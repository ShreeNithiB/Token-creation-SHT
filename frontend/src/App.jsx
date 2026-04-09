import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { motion, AnimatePresence } from 'framer-motion';
import { Wallet, Info, Lock, Award, Clock, ArrowRightLeft, Loader2, TrendingUp, Calendar } from 'lucide-react';
import { 
  SHREE_TOKEN_ADDRESS, 
  STAKING_CONTRACT_ADDRESS, 
  SHREE_TOKEN_ABI, 
  STAKING_CONTRACT_ABI 
} from './constants';
import './App.css';

function App() {
  const [account, setAccount] = useState('');
  const [signer, setSigner] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Contract data
  const [tokenBalance, setTokenBalance] = useState('0');
  const [allowance, setAllowance] = useState('0');
  const [userStake, setUserStake] = useState(null);
  const [tvl, setTvl] = useState('0');

  // Form states
  const [stakeAmount, setStakeAmount] = useState('');
  const [lockPeriod, setLockPeriod] = useState(1); // Default 1 month
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  const connectWallet = async () => {
    if (!window.ethereum) {
      setError('Please install MetaMask');
      return;
    }
    try {
      setLoading(true);
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      const userSigner = await browserProvider.getSigner();
      setAccount(accounts[0]);
      setSigner(userSigner);
      setLoading(false);
    } catch (err) {
      setError('Failed to connect wallet');
      setLoading(false);
    }
  };

  const fetchContractData = async () => {
    if (!signer || !account) return;
    try {
      const tokenContract = new ethers.Contract(SHREE_TOKEN_ADDRESS, SHREE_TOKEN_ABI, signer);
      const stakingContract = new ethers.Contract(STAKING_CONTRACT_ADDRESS, STAKING_CONTRACT_ABI, signer);

      const [balance, currentAllowance, stake, totalLocked] = await Promise.all([
        tokenContract.balanceOf(account),
        tokenContract.allowance(account, STAKING_CONTRACT_ADDRESS),
        stakingContract.getStake(account),
        stakingContract.totalStaked()
      ]);

      setTokenBalance(ethers.formatEther(balance));
      setAllowance(ethers.formatEther(currentAllowance));
      setTvl(ethers.formatEther(totalLocked));

      if (stake.isActive) {
        setUserStake({
          amount: ethers.formatEther(stake.amount),
          reward: ethers.formatEther(stake.reward),
          startTime: Number(stake.startTime),
          lockPeriod: Number(stake.lockPeriod),
          isActive: stake.isActive,
          unlockTime: Number(stake.startTime) + Number(stake.lockPeriod)
        });
      } else {
        setUserStake(null);
      }
    } catch (err) {
      console.error('Fetch error:', err);
    }
  };

  useEffect(() => {
    if (signer) {
      fetchContractData();
      const interval = setInterval(fetchContractData, 15000);
      return () => clearInterval(interval);
    }
  }, [signer, account]);

  // Countdown timer logic
  useEffect(() => {
    if (userStake) {
      const timer = setInterval(() => {
        const now = Math.floor(Date.now() / 1000);
        const diff = userStake.unlockTime - now;
        if (diff > 0) {
          setTimeLeft({
            days: Math.floor(diff / 86400),
            hours: Math.floor((diff % 86400) / 3600),
            mins: Math.floor((diff % 3600) / 60),
            secs: diff % 60
          });
        } else {
          setTimeLeft({ days: 0, hours: 0, mins: 0, secs: 0 });
          clearInterval(timer);
        }
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [userStake]);

  const handleApprove = async () => {
    if (!signer || !stakeAmount) return;
    try {
      setLoading(true);
      const tokenContract = new ethers.Contract(SHREE_TOKEN_ADDRESS, SHREE_TOKEN_ABI, signer);
      const tx = await tokenContract.approve(STAKING_CONTRACT_ADDRESS, ethers.parseEther(stakeAmount));
      await tx.wait();
      setSuccess('Tokens approved!');
      fetchContractData();
    } finally { setLoading(false); }
  };

  const handleStake = async () => {
    if (!signer || !stakeAmount) return;
    try {
      setLoading(true);
      const stakingContract = new ethers.Contract(STAKING_CONTRACT_ADDRESS, STAKING_CONTRACT_ABI, signer);
      const tx = await stakingContract.stake(ethers.parseEther(stakeAmount), lockPeriod);
      await tx.wait();
      setSuccess('Staked successfully!');
      fetchContractData();
      setStakeAmount('');
    } catch (err) {
      setError(err.reason || 'Staking failed');
    } finally { setLoading(false); }
  };

  const handleUnstake = async () => {
    if (!signer) return;
    try {
      setLoading(true);
      const stakingContract = new ethers.Contract(STAKING_CONTRACT_ADDRESS, STAKING_CONTRACT_ABI, signer);
      const tx = await stakingContract.unstake();
      await tx.wait();
      setSuccess('Withdrawn successfully!');
      fetchContractData();
    } catch (err) {
      setError(err.reason || 'Unstaking failed');
    } finally { setLoading(false); }
  };

  const canUnstake = userStake && (Date.now() / 1000 >= userStake.unlockTime);
  const isApproved = Number(allowance) >= Number(stakeAmount) && Number(stakeAmount) > 0;

  return (
    <div className="app-container">
      <nav>
        <div className="logo">ShreeStaking <span style={{fontSize: '0.8rem', opacity: 0.6}}>V2.0</span></div>
        <button onClick={connectWallet} className="connect-btn">
          {account ? `${account.substring(0,6)}...${account.substring(38)}` : 'Connect Wallet'}
        </button>
      </nav>

      <main className="dashboard">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card">
          <h2><TrendingUp size={24} style={{marginRight: '10px'}}/> Protocol Stats</h2>
          <div className="stats-grid">
            <div className="stat-item highlight">
              <p className="stat-label">Total Value Locked (TVL)</p>
              <p className="stat-value">{Number(tvl).toLocaleString()} SHT</p>
            </div>
            <div className="stat-item">
              <p className="stat-label">Your Balance</p>
              <p className="stat-value">{Number(tokenBalance).toFixed(2)} SHT</p>
            </div>
          </div>

          <h2 style={{marginTop: '2rem'}}><Info size={24} style={{marginRight: '10px'}}/> Your active stake</h2>
          {userStake ? (
            <div className="stat-item stake-info">
              <div className="stake-details-grid">
                <div className="detail-box">
                  <p className="detail-label">Staked Principal</p>
                  <p className="detail-value">{userStake.amount} SHT</p>
                </div>
                <div className="detail-box">
                  <p className="detail-label">Lock Duration</p>
                  <p className="detail-value">{Math.round(userStake.lockPeriod / 2592000)} Months</p>
                </div>
                <div className="detail-box reward">
                  <p className="detail-label">Reward Earned</p>
                  <p className="detail-value">+{userStake.reward} SHT</p>
                </div>
              </div>
              
              <div className="countdown-container">
                <p className="stat-label" style={{textAlign: 'center', marginTop: '0.5rem'}}><Clock size={16}/> Unlock Countdown</p>
                <div className="timer">
                  <div className="timer-unit"><span>{timeLeft.days}</span><label>Days</label></div>
                  <div className="timer-unit"><span>{timeLeft.hours}</span><label>Hours</label></div>
                  <div className="timer-unit"><span>{timeLeft.mins}</span><label>Mins</label></div>
                  <div className="timer-unit"><span>{timeLeft.secs}</span><label>Secs</label></div>
                </div>
              </div>

              <button 
                onClick={handleUnstake} 
                className={`btn ${canUnstake ? 'btn-primary' : 'disabled'}`}
                disabled={!canUnstake || loading}
                style={{width: '100%', marginTop: '1.5rem'}}
              >
                {loading ? <Loader2 className="animate-spin" /> : canUnstake ? 'Unstake & Claim Rewards' : 'Locked until maturity'}
              </button>
            </div>
          ) : (
            <p style={{color: 'var(--text-muted)'}}>No active stake found. Start earning rewards below!</p>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card">
          <h2><Lock size={24} style={{marginRight: '10px'}}/> Create New Stake</h2>
          <div className="staking-form">
            <div className="input-group">
              <label>Amount to Stake</label>
              <div className="input-wrapper">
                <input type="number" placeholder="0.0" value={stakeAmount} onChange={(e) => setStakeAmount(e.target.value)} />
                <span className="token-symbol">SHT</span>
              </div>
              <p style={{fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'right'}}>Max: {Number(tokenBalance).toFixed(2)} SHT</p>
            </div>

            <div className="input-group">
              <label>Choose Your Lock Period (APR)</label>
              <div className="lock-options">
                {[
                  { m: 1, r: '8%', apr: '96%' },
                  { m: 3, r: '15%', apr: '60%' },
                  { m: 12, r: '35%', apr: '35%' }
                ].map((opt) => (
                  <div 
                    key={opt.m}
                    className={`lock-option ${lockPeriod === opt.m ? 'active' : ''}`}
                    onClick={() => setLockPeriod(opt.m)}
                  >
                    <span className="lock-period">{opt.m} {opt.m === 1 ? 'Month' : 'Months'}</span>
                    <span className="lock-reward">{opt.r} Bonus</span>
                    <span style={{fontSize: '0.7rem', opacity: 0.5}}>APR: {opt.apr}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="action-btns">
              {!isApproved ? (
                <button onClick={handleApprove} disabled={loading || !stakeAmount} className="btn btn-primary">
                  {loading ? <Loader2 className="animate-spin" /> : 'Approve SHT'}
                </button>
              ) : (
                <button onClick={handleStake} disabled={loading || userStake} className="btn btn-primary">
                  {loading ? <Loader2 className="animate-spin" /> : 'Confirm Staking'}
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </main>

      <AnimatePresence>
        {error && <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="toast error">{error}</motion.div>}
        {success && <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="toast success">{success}</motion.div>}
      </AnimatePresence>
    </div>
  );
}

export default App;
