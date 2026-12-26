import { useState } from "react";

// Keeps the values of a form whose inputs each have a "name".
// "formatters" can reshape what is typed, for example { phone: formatPhoneNumber }.
export const useForm = (initialValues, formatters = {}) => {
  const [initial] = useState(initialValues);
  const [values, setValues] = useState(initial);

  const handleChange = ({ target: { name, value } }) => {
    const format = formatters[name];
    setValues((previous) => ({ ...previous, [name]: format ? format(value) : value }));
  };

  const reset = () => setValues(initial);

  return { values, handleChange, reset };
};
