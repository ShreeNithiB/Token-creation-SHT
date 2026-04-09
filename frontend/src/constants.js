export const SHREE_TOKEN_ADDRESS = "0x92a562D66cA8Da8714229e11e0e821F6F1822d27";
export const STAKING_CONTRACT_ADDRESS = "0xF1f15fE8146B459B814513CB85933c172913bCc9";

export const SHREE_TOKEN_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function balanceOf(address) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)"
];

export const STAKING_CONTRACT_ABI = [
  "function stake(uint256 amount, uint256 lockPeriodMonths) external",
  "function unstake() external",
  "function getStake(address user) external view returns (uint256 amount, uint256 reward, uint256 startTime, uint256 lockPeriod, bool withdrawn, bool isActive)",
  "function totalStaked() view returns (uint256)",
  "event Staked(address indexed user, uint256 amount, uint256 reward, uint256 lockPeriod)",
  "event Unstaked(address indexed user, uint256 totalAmount)"
];
