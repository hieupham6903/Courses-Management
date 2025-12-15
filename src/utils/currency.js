export const formatVND = (number) => {
  if (number === null || number === undefined || isNaN(number)) {
    return "0 ₫";
  }
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(number);
};

export const formatCurrency = formatVND;
