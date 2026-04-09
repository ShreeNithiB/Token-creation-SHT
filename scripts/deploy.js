const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  // 1. Deploy ShreeToken
  const ShreeToken = await hre.ethers.getContractFactory("ShreeToken");
  const shreeToken = await ShreeToken.deploy(deployer.address);
  await shreeToken.waitForDeployment();
  const shreeTokenAddress = await shreeToken.getAddress();
  console.log("ShreeToken deployed to:", shreeTokenAddress);

  // 2. Deploy StakingContract
  const StakingContract = await hre.ethers.getContractFactory("StakingContract");
  const stakingContract = await StakingContract.deploy(shreeTokenAddress, deployer.address);
  await stakingContract.waitForDeployment();
  const stakingContractAddress = await stakingContract.getAddress();
  console.log("StakingContract deployed to:", stakingContractAddress);

  // 3. Fund StakingContract with rewards
  const amountToFund = hre.ethers.parseUnits("500000", 18);
  const tx = await shreeToken.transfer(stakingContractAddress, amountToFund);
  await tx.wait();
  console.log("StakingContract funded with 500,000 SHT for rewards.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
