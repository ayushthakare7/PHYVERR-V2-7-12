export const createLocation = async (tx, data) => {
  return tx.location.create({
    data,
  });
};

export const findLocationByServiceId = async (
  tx,
  serviceId
) => {
  return tx.location.findUnique({
    where: {
      serviceId,
    },
  });
};

export const updateLocationByServiceId = async (
  tx,
  serviceId,
  data
) => {
  return tx.location.update({
    where: {
      serviceId,
    },
    data,
  });
};