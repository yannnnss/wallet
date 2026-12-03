const disconnectBtn = document.getElementById("disconnectBtn");

// Kembalikan tampilan ke kondisi belum terhubung
function resetWalletUI() {
  statusEl.textContent = "Not Connected";
  statusEl.style.color = "";
  addressEl.textContent = "-";
  snowtraceLink.hidden = true;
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
const switchBtn = document.getElementById("switchBtn");
const statusEl = document.getElementById("status");
const addressEl = document.getElementById("address");
const networkEl = document.getElementById("network");
const balanceEl = document.getElementById("balance");
const copyBtn = document.getElementById("copyBtn");
const snowtraceLink = document.getElementById("snowtraceLink");

// Avalanche Fuji Testnet chainId (hex)
const AVALANCHE_FUJI_CHAIN_ID = "0xa869";

// Alamat lengkap yang sedang terhubung (untuk disalin)
let currentAddress = null;

// Tampilkan alamat dalam bentuk singkat, contoh: 0x1234...abcd
function shortenAddress(address) {
  return address.slice(0, 6) + "..." + address.slice(-4);
}

// Salin alamat lengkap ke clipboard
async function copyAddress() {
  if (!currentAddress) {
    return;
  }

  try {
    await navigator.clipboard.writeText(currentAddress);
  } catch (error) {
    // Fallback untuk browser tanpa akses Clipboard API
    const textarea = document.createElement("textarea");
    textarea.value = currentAddress;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  }

  copyBtn.textContent = "Disalin ✅";
  setTimeout(() => {
    copyBtn.textContent = "📋 Salin";
  }, 2000);
}

copyBtn.addEventListener("click", copyAddress);

function formatAvaxBalance(balanceWei) {
  const balance = parseInt(balanceWei, 16);
  console.log({ balance });
  return (balance / 1e18).toFixed(4);
}

// Minta wallet pindah sendiri ke Avalanche Fuji Testnet,
// jadi pengguna tidak perlu ganti network secara manual.
async function switchToFuji() {
  if (typeof window.ethereum === "undefined") {
    statusEl.textContent = "Core Wallet tidak terdeteksi. Silakan install Core Wallet.";
    statusEl.style.color = "#e84118";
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
    statusEl.textContent = "Core Wallet tidak terdeteksi. Silakan install Core Wallet.";
    statusEl.style.color = "#e84118";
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
    currentAddress = address;
    addressEl.textContent = shortenAddress(address);
    copyBtn.hidden = false;
    snowtraceLink.href = "https://testnet.snowtrace.io/address/" + address;
    snowtraceLink.hidden = false;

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
    disconnectBtn.hidden = true;
    statusEl.textContent = "Connection Failed ❌";
    currentAddress = null;
    copyBtn.hidden = true;
    snowtraceLink.hidden = true;
  }
}

connectBtn.addEventListener("click", connectWallet);
switchBtn.addEventListener("click", switchToFuji);
