const GST_RATE = 0.18;
const billItems = [];

const form = document.getElementById("itemForm");
const nameInput = document.getElementById("name");
const qtyInput = document.getElementById("qty");
const priceInput = document.getElementById("price");
const billBody = document.getElementById("billBody");
const message = document.getElementById("message");
const clearBtn = document.getElementById("clearBtn");
const pdfBtn = document.getElementById("pdfBtn");
const subtotalElement = document.getElementById("subtotal");
const gstElement = document.getElementById("gst");
const grandTotalElement = document.getElementById("grandTotal");

const formatMoney = (value) => `Rs ${value.toFixed(2)}`;

const getBillTotals = () => {
  const subtotal = billItems.reduce((sum, item) => sum + item.total, 0);
  const gst = subtotal * GST_RATE;
  const grandTotal = subtotal + gst;

  return { subtotal, gst, grandTotal };
};

const updateTotals = () => {
  const { subtotal, gst, grandTotal } = getBillTotals();

  subtotalElement.textContent = formatMoney(subtotal);
  gstElement.textContent = formatMoney(gst);
  grandTotalElement.textContent = formatMoney(grandTotal);
};

const generatePdfBill = () => {
  if (billItems.length === 0) {
    message.textContent = "Add at least one item before generating PDF.";
    return;
  }

  if (!window.jspdf || !window.jspdf.jsPDF) {
    message.textContent = "PDF library failed to load. Please refresh and try again.";
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const { subtotal, gst, grandTotal } = getBillTotals();
  const billDate = new Date().toLocaleString();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("Mall Billing System", 14, 18);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(`Date: ${billDate}`, 14, 26);
  doc.text("Currency: INR", 14, 32);

  let y = 42;
  doc.setFont("helvetica", "bold");
  doc.text("Item", 14, y);
  doc.text("Qty", 112, y);
  doc.text("Price", 135, y);
  doc.text("Total", 170, y);
  doc.line(14, y + 2, 196, y + 2);

  doc.setFont("helvetica", "normal");
  y += 10;

  billItems.forEach((item) => {
    if (y > 265) {
      doc.addPage();
      y = 20;
    }

    const itemName = item.name.length > 34 ? `${item.name.slice(0, 34)}...` : item.name;
    doc.text(itemName, 14, y);
    doc.text(String(item.qty), 112, y);
    doc.text(item.price.toFixed(2), 135, y);
    doc.text(item.total.toFixed(2), 170, y);
    y += 8;
  });

  y += 8;
  doc.line(120, y - 5, 196, y - 5);
  doc.text(`Subtotal: ${subtotal.toFixed(2)}`, 130, y + 2);
  doc.text(`GST (18%): ${gst.toFixed(2)}`, 130, y + 10);

  doc.setFont("helvetica", "bold");
  doc.text(`Grand Total: ${grandTotal.toFixed(2)}`, 130, y + 20);

  const stamp = new Date().toISOString().slice(0, 10);
  doc.save(`mall-bill-${stamp}.pdf`);
  message.textContent = "PDF generated successfully.";
};

const renderRows = () => {
  if (billItems.length === 0) {
    billBody.innerHTML = '<tr><td colspan="5">No items added yet.</td></tr>';
    updateTotals();
    return;
  }

  billBody.innerHTML = billItems
    .map(
      (item, index) => `
        <tr>
          <td>${item.name}</td>
          <td>${item.qty}</td>
          <td>${formatMoney(item.price)}</td>
          <td>${formatMoney(item.total)}</td>
          <td><button class="remove-btn" data-index="${index}" type="button">Remove</button></td>
        </tr>
      `
    )
    .join("");

  updateTotals();
};

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const qty = Number(qtyInput.value);
  const price = Number(priceInput.value);

  if (!name || qty <= 0 || price < 0) {
    message.textContent = "Enter valid item details first.";
    return;
  }

  billItems.push({
    name,
    qty,
    price,
    total: qty * price,
  });

  message.textContent = `${name} added to bill.`;
  form.reset();
  qtyInput.value = "1";
  renderRows();
});

billBody.addEventListener("click", (event) => {
  const target = event.target;

  if (!(target instanceof HTMLElement) || !target.classList.contains("remove-btn")) {
    return;
  }

  const index = Number(target.getAttribute("data-index"));
  billItems.splice(index, 1);
  message.textContent = "Item removed.";
  renderRows();
});

clearBtn.addEventListener("click", () => {
  billItems.length = 0;
  message.textContent = "Bill cleared.";
  renderRows();
});

pdfBtn.addEventListener("click", generatePdfBill);

const revealItems = document.querySelectorAll(".reveal");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
      }
    });
  },
  { threshold: 0.2 }
);

revealItems.forEach((item) => observer.observe(item));
renderRows();
