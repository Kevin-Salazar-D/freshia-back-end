/**
 * Calcula la fecha de expiración sumando los días restantes a la fecha actual normalizada en UTC.
 */
const calculateExpirationDate = (daysToAdd: number): Date => {
  const now = new Date();
  const targetDate = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );

  // Sumamos los días restantes
  targetDate.setUTCDate(targetDate.getUTCDate() + daysToAdd);

  return targetDate;
};

export default calculateExpirationDate;