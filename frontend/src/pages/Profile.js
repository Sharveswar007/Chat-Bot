import React, { useState, useEffect } from 'react';
import { userAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      // First try to get from localStorage
      const userData = localStorage.getItem('user');
      if (userData) {
        const user = JSON.parse(userData);
        setFormData({
          name: user.name || '',
          email: user.email || '',
          password: '',
          confirmPassword: ''
        });
        setUserProfile(user);
      }

      // Then fetch fresh data from API
      const response = await userAPI.getProfile();
      const profileData = response.data.data.user;
      setFormData({
        name: profileData.name || '',
        email: profileData.email || '',
        password: '',
        confirmPassword: ''
      });
      setUserProfile(profileData);
      
      // Update localStorage with fresh data
      localStorage.setItem('user', JSON.stringify(profileData));
    } catch (error) {
      console.error('Failed to load profile:', error);
      // Fallback to localStorage data if API fails
      const userData = localStorage.getItem('user');
      if (userData) {
        const user = JSON.parse(userData);
        setFormData({
          name: user.name || '',
          email: user.email || '',
          password: '',
          confirmPassword: ''
        });
        setUserProfile(user);
      }
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const showMessage = (msg, type) => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => {
      setMessage('');
      setMessageType('');
    }, 5000);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validate passwords if provided
    if (formData.password) {
      if (formData.password !== formData.confirmPassword) {
        showMessage('Passwords do not match', 'error');
        setLoading(false);
        return;
      }
      if (formData.password.length < 8) {
        showMessage('Password must be at least 8 characters long', 'error');
        setLoading(false);
        return;
      }
    }

    try {
      const updateData = {
        name: formData.name,
        email: formData.email
      };

      if (formData.password) {
        updateData.password = formData.password;
      }

      const response = await userAPI.editProfile(updateData);
      const updatedUser = response.data.data.user;
      
      // Update localStorage with new user data
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUserProfile(updatedUser);
      
      // Dispatch event to notify App component of user data change
      window.dispatchEvent(new Event('authChange'));
      
      showMessage('Profile updated successfully!', 'success');
      
      // Clear password fields
      setFormData(prev => ({
        ...prev,
        password: '',
        confirmPassword: ''
      }));
    } catch (error) {
      showMessage(error.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmText = 'DELETE';
    const userInput = prompt(
      `Are you sure you want to delete your account? This action cannot be undone.\n\nType "${confirmText}" to confirm:`
    );

    if (userInput === confirmText) {
      setLoading(true);
      try {
        await userAPI.deleteAccount();
        
        // Clear all local storage
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        // Dispatch auth change event
        window.dispatchEvent(new Event('authChange'));
        
        alert('Account deleted successfully.');
        navigate('/login');
      } catch (error) {
        showMessage(error.response?.data?.message || 'Failed to delete account', 'error');
      } finally {
        setLoading(false);
      }
    }
  };

  const getUserInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
  };

  return (
    <div className="profile-container">
      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar">
            {getUserInitials(userProfile?.name || formData.name)}
          </div>
          <h2>Profile Settings</h2>
          <p>Manage your account information</p>
          {userProfile && (
            <div className="profile-info">
              <p><strong>Member since:</strong> {new Date(userProfile.createdAt).toLocaleDateString()}</p>
              {userProfile.stats && (
                <p><strong>Total Chats:</strong> {userProfile.stats.totalChats || 0}</p>
              )}
            </div>
          )}
        </div>

        {message && (
          <div className={`${messageType === 'error' ? 'error-message' : 'success-message'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleUpdateProfile}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">New Password (optional)</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Leave blank to keep current password"
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm New Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm new password"
            />
          </div>

          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Updating...' : 'Update Profile'}
          </button>
        </form>

        <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid #ddd' }}>
          <h3 style={{ color: '#dc3545', marginBottom: '1rem' }}>Danger Zone</h3>
          <p style={{ marginBottom: '1rem', color: '#666' }}>
            Once you delete your account, there is no going back. Please be certain.
          </p>
          <button 
            onClick={handleDeleteAccount}
            className="btn btn-danger"
            disabled={loading}
          >
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;