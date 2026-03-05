import z from 'zod';

const DATABASE_URI = z.string().nonempty();
export default {
  DATABASE_URI,
};
