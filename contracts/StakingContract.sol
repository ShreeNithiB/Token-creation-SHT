// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract StakingContract is ReentrancyGuard, Ownable {
    IERC20 public stakingToken;

    struct Stake {
        uint256 amount;
        uint256 reward;
        uint256 startTime;
        uint256 lockPeriod; // In seconds
        bool withdrawn;
        bool isActive;
    }

    mapping(address => Stake) public stakes;
    uint256 public totalStaked;

    event Staked(address indexed user, uint256 amount, uint256 reward, uint256 lockPeriod);
    event Unstaked(address indexed user, uint256 totalAmount);

    constructor(address _stakingToken, address initialOwner) Ownable(initialOwner) {
        stakingToken = IERC20(_stakingToken);
    }

    function stake(uint256 _amount, uint256 _lockPeriodMonths) external nonReentrant {
        require(_amount > 0, "Amount must be greater than 0");
        require(!stakes[msg.sender].isActive, "Existing active stake found");
        
        uint256 rewardPercentage;
        uint256 lockSeconds;

        if (_lockPeriodMonths == 1) {
            rewardPercentage = 8;
            lockSeconds = 30 days;
        } else if (_lockPeriodMonths == 3) {
            rewardPercentage = 15;
            lockSeconds = 90 days;
        } else if (_lockPeriodMonths == 12) {
            rewardPercentage = 35;
            lockSeconds = 365 days;
        } else {
            revert("Invalid lock period.");
        }

        uint256 calculatedReward = (_amount * rewardPercentage) / 100;

        // Effects
        stakes[msg.sender] = Stake({
            amount: _amount,
            reward: calculatedReward,
            startTime: block.timestamp,
            lockPeriod: lockSeconds,
            withdrawn: false,
            isActive: true
        });

        // Interactions
        totalStaked += _amount;
        require(stakingToken.transferFrom(msg.sender, address(this), _amount), "Transfer failed");

        emit Staked(msg.sender, _amount, calculatedReward, lockSeconds);
    }

    function unstake() external nonReentrant {
        Stake storage userStake = stakes[msg.sender];
        
        require(userStake.isActive, "No active stake");
        require(!userStake.withdrawn, "Already withdrawn");
        require(block.timestamp >= userStake.startTime + userStake.lockPeriod, "Lock period not ended");

        uint256 totalPayout = userStake.amount + userStake.reward;

        // Effects
        userStake.withdrawn = true;
        userStake.isActive = false;

        totalStaked -= userStake.amount;
        // Interactions
        require(stakingToken.balanceOf(address(this)) >= totalPayout, "Insufficient contract balance for rewards");
        require(stakingToken.transfer(msg.sender, totalPayout), "Transfer failed");

        emit Unstaked(msg.sender, totalPayout);
    }

    function getStake(address _user) external view returns (
        uint256 amount,
        uint256 reward,
        uint256 startTime,
        uint256 lockPeriod,
        bool withdrawn,
        bool isActive
    ) {
        Stake memory s = stakes[_user];
        return (s.amount, s.reward, s.startTime, s.lockPeriod, s.withdrawn, s.isActive);
    }

    // Function to fund the contract with rewards tokens (only owner can withdraw if needed, but here simple funding)
    // The owner should send SHT tokens to this contract to cover rewards.
}
