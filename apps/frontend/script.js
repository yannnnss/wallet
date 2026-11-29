const disconnectBtn = document.getElementById("disconnectBtn");

// Kembalikan tampilan ke kondisi belum terhubung
function resetWalletUI() {
  statusEl.textContent = "Not Connected";
  statusEl.style.color = "";
  addressEl.textContent = "-";
  networkEl.textContent = "-";
  balanceEl.textContent = "-";
  disconnectBtn.hidden = true;
}

// Provider wallet (Core/MetaMask) tidak menyediakan API disconnect,
// jadi disconnect di sini berarti membersihkan status di dApp saja.
// Wallet tetap terhubung di sisi extension sampai pengguna memutusnya manual.
function disconnectWallet() {
  resetWalletUI();
  statusEl.textContent = "Disconnected";
}

disconnectBtn.addEventListener("click", disconnectWallet);

// Perbarui status otomatis saat pengguna ganti akun/network di wallet,
// tanpa perlu refresh halaman.
if (typeof window.ethereum !== "undefined") {
  // Akun diganti atau diputus di wallet
  window.ethereum.on("accountsChanged", (accounts) => {
    if (accounts.length === 0) {
      resetWalletUI();
    } else {
      connectWallet();
    }
  });

  // Network diganti di wallet
  window.ethereum.on("chainChanged", () => {
    connectWallet();
  });
}

const connectBtn = document.getElementById("connectBtn");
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
    disconnectBtn.hidden = false;

    // Get chainId
    const chainId = await window.ethereum.request({
      method: "eth_chainId",
    });

    console.log({ chainId });

    if (chainId === AVALANCHE_FUJI_CHAIN_ID) {
      networkEl.textContent = "Avalanche Fuji Testnet";
      statusEl.textContent = "Connected ✅";
      statusEl.style.color = "#4cd137";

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
    }
  } catch (error) {
    console.error(error);
    disconnectBtn.hidden = true;
    statusEl.textContent = "Connection Failed ❌";
  }
}

connectBtn.addEventListener("click", connectWallet);
