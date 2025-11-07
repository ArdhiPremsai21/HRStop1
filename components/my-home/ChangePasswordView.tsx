import React, { useState, useMemo } from 'react';
import SectionHeader from './common/SectionHeader';
import PasswordInput from './common/PasswordInput';
import Button from '../ui/Button';
import { ICONS } from '../../constants';

const ChangePasswordView: React.FC = () => {
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);

  const passwordPolicy = {
    minLength: 8,
    uppercase: true,
    lowercase: true,
    number: true,
    specialChar: true,
  };

  const validatePassword = (password: string) => {
    if (/\s/.test(password)) return 'Password cannot contain white spaces.';
    if (password.length < passwordPolicy.minLength) return `Must be at least ${passwordPolicy.minLength} characters.`;
    if (passwordPolicy.uppercase && !/[A-Z]/.test(password)) return 'Must contain at least one uppercase letter.';
    if (passwordPolicy.lowercase && !/[a-z]/.test(password)) return 'Must contain at least one lowercase letter.';
    if (passwordPolicy.number && !/\d/.test(password)) return 'Must contain at least one number.';
    if (passwordPolicy.specialChar && !/[!@#$%^&*]/.test(password)) return 'Must contain at least one special character (!@#$%^&*).';
    return '';
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswords(prev => ({ ...prev, [name]: value }));
    
    // Clear error on change
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const isFormValid = useMemo(() => {
    const newPasswordError = validatePassword(passwords.newPassword);
    const passwordsMatch = passwords.newPassword === passwords.confirmPassword;
    
    return (
      passwords.currentPassword.length > 0 &&
      !/\s/.test(passwords.currentPassword) &&
      passwords.newPassword.length > 0 &&
      passwords.confirmPassword.length > 0 &&
      !newPasswordError &&
      passwordsMatch
    );
  }, [passwords]);
  
  const handleUpdate = () => {
    // Frontend validation before submission
    let newErrors = { currentPassword: '', newPassword: '', confirmPassword: '' };
    let isValid = true;

    if (!passwords.currentPassword) {
      newErrors.currentPassword = 'Current password is required.';
      isValid = false;
    } else if (/\s/.test(passwords.currentPassword)) {
      newErrors.currentPassword = 'Password cannot contain white spaces.';
      isValid = false;
    }

    const newPasswordError = validatePassword(passwords.newPassword);
    if (newPasswordError) {
      newErrors.newPassword = newPasswordError;
      isValid = false;
    }
    
    if (passwords.newPassword !== passwords.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
      isValid = false;
    }

    if (!isValid) {
      setErrors(newErrors);
      return;
    }
    
    setIsLoading(true);
    // Simulate API call
    console.log("Submitting new password:", {
      current_password: passwords.currentPassword,
      new_password: passwords.newPassword,
      confirm_password: passwords.confirmPassword
    });

    setTimeout(() => {
      setIsLoading(false);
      // Simulate success
      alert('Password updated successfully.');
      handleReset();
    }, 1500);
  };

  const handleReset = () => {
    setPasswords({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setErrors({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md max-w-2xl mx-auto">
      <SectionHeader title="Change Password" />
      <div className="p-6 space-y-6">
        <p className="text-sm text-gray-600">
          Update your account password securely. Ensure your new password follows the password policy.
        </p>

        <PasswordInput
          label="Current Password"
          id="currentPassword"
          name="currentPassword"
          value={passwords.currentPassword}
          onChange={handleChange}
          error={errors.currentPassword}
          autoComplete="current-password"
          required
        />
        <PasswordInput
          label="New Password"
          id="newPassword"
          name="newPassword"
          value={passwords.newPassword}
          onChange={handleChange}
          error={errors.newPassword}
          autoComplete="new-password"
          required
        />
        <PasswordInput
          label="Confirm Password"
          id="confirmPassword"
          name="confirmPassword"
          value={passwords.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          autoComplete="new-password"
          required
        />
        
        <div className="flex justify-end space-x-2 pt-4 border-t">
          <Button onClick={handleUpdate} variant="primary" disabled={!isFormValid || isLoading}>
            {isLoading ? 'Updating...' : <>{ICONS.edit} <span className="ml-2">Update</span></>}
          </Button>
          <Button onClick={handleReset} variant="secondary">
            <span className="h-4 w-4">{ICONS.refresh}</span> <span className="ml-2">Reset</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChangePasswordView;