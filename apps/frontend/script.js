const connectBtn = document.getElementById("connectBtn");
const switchBtn = document.getElementById("switchBtn");
const statusEl = document.getElementById("status");
const addressEl = document.getElementById("address");
const networkEl = document.getElementById("network");
const balanceEl = document.getElementById("balance");

// Avalanche Fuji Testnet chainId (hex)
const AVALANCHE_FUJI_CHAIN_ID = "0xa869";

function formatAvaxBalance(balanceWei) {
  const balance = parseInt(balanceWei, 16);
  console.log({ balance });
  return (balance / 1e18).toFixed(4);
}

// Minta wallet pindah sendiri ke Avalanche Fuji Testnet,
// jadi pengguna tidak perlu ganti network secara manual.
async function switchToFuji() {
  if (typeof window.ethereum === "undefined") {
    alert("Core Wallet tidak terdeteksi. Silakan install Core Wallet.");
    return;
  }

  try {
    statusEl.textContent = "Switching to Fuji...";

    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: AVALANCHE_FUJI_CHAIN_ID }],
    });

    // Berhasil pindah network, muat ulang status wallet
    switchBtn.hidden = true;
    await connectWallet();
  } catch (error) {
    console.error(error);
    // 4902 = network Fuji belum ditambahkan di wallet pengguna
    if (error.code === 4902) {
      alert("Network Avalanche Fuji belum ada di wallet. Silakan tambahkan network Fuji secara manual di Core Wallet.");
    } else if (error.code === 4001) {
      statusEl.textContent = "Pindah network dibatalkan";
    } else {
      statusEl.textContent = "Gagal pindah ke Fuji ❌";
    }
  }
}

async function connectWallet() {
  if (typeof window.ethereum === "undefined") {
    alert("Core Wallet tidak terdeteksi. Silakan install Core Wallet.");
    return;
  }

  console.log("window.ethereum", window.ethereum);

  try {
    statusEl.textContent = "Connecting...";

    // Request wallet accounts
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    const address = accounts[0];
    addressEl.textContent = address;

    console.log({ address });

    // Get chainId
    const chainId = await window.ethereum.request({
      method: "eth_chainId",
    });

    console.log({ chainId });

    if (chainId === AVALANCHE_FUJI_CHAIN_ID) {
      networkEl.textContent = "Avalanche Fuji Testnet";
      statusEl.textContent = "Connected ✅";
      statusEl.style.color = "#4cd137";
      switchBtn.hidden = true;

      // Get AVAX balance
      const balanceWei = await window.ethereum.request({
        method: "eth_getBalance",
        params: [address, "latest"],
      });

      console.log({ balanceWei });

      balanceEl.textContent = formatAvaxBalance(balanceWei);
    } else {
      networkEl.textContent = "Wrong Network ❌";
      statusEl.textContent = "Please switch to Avalanche Fuji";
      statusEl.style.color = "#fbc531";
      balanceEl.textContent = "-";
      switchBtn.hidden = false;
    }
  } catch (error) {
    console.error(error);
    statusEl.textContent = "Connection Failed ❌";
  }
}

connectBtn.addEventListener("click", connectWallet);
switchBtn.addEventListener("click", switchToFuji);
