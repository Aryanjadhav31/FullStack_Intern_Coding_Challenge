const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,16}$/;

export const validateSignupForm = ({ name, email, password, address }) => {
  const errors = {};

  if (!name || name.trim().length < 20) {
    errors.name = 'Name must be at least 20 characters long';
  } else if (name.trim().length > 60) {
    errors.name = 'Name cannot exceed 60 characters';
  }

  if (!email || !EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address';
  }

  if (!password || !PASSWORD_REGEX.test(password)) {
    errors.password =
      'Password must be 8-16 characters with at least one uppercase letter and one special character';
  }

  if (!address || address.trim().length < 1) {
    errors.address = 'Address is required';
  } else if (address.trim().length > 400) {
    errors.address = 'Address cannot exceed 400 characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateLoginForm = ({ email, password }) => {
  const errors = {};

  if (!email || !EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address';
  }

  if (!password || password.length === 0) {
    errors.password = 'Password is required';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateUpdatePasswordForm = ({ currentPassword, newPassword }) => {
  const errors = {};

  if (!currentPassword) {
    errors.currentPassword = 'Current password is required';
  }

  if (!newPassword || !PASSWORD_REGEX.test(newPassword)) {
    errors.newPassword =
      'Password must be 8-16 characters with at least one uppercase letter and one special character';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateStoreForm = ({ name, email, address }) => {
  const errors = {};

  if (!name || name.trim().length === 0) {
    errors.name = 'Store name is required';
  } else if (name.trim().length > 60) {
    errors.name = 'Store name cannot exceed 60 characters';
  }

  if (!email || !EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid store email address';
  }

  if (!address || address.trim().length === 0) {
    errors.address = 'Store address is required';
  } else if (address.trim().length > 400) {
    errors.address = 'Store address cannot exceed 400 characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
