export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
};

// export const parseCurrency = (value: string) => {
//   return parseFloat(value.replace("R$", "").replace(",", "."));
// };
