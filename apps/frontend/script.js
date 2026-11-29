const connectBtn = document.getElementById("connectBtn");
const statusEl = document.getElementById("status");
const addressEl = document.getElementById("address");
const networkEl = document.getElementById("network");
const balanceEl = document.getElementById("balance");
const copyBtn = document.getElementById("copyBtn");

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
    currentAddress = address;
    addressEl.textContent = shortenAddress(address);
    copyBtn.hidden = false;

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
    statusEl.textContent = "Connection Failed ❌";
    currentAddress = null;
    copyBtn.hidden = true;
  }
}

connectBtn.addEventListener("click", connectWallet);
