import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { buildAdminRequestInit, setAdminCsrfToken, clearAdminCsrfToken } from '../utils/adminSession';
import { API_BASE_URL, apiUrl } from '../config/api';

const getStoredToken = () => localStorage.getItem('token') || null;
const getStoredPendingEmail = () => sessionStorage.getItem('ec_pending_verify_email') || '';

export const signupUser = createAsyncThunk(
  'auth/signupUser',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await fetch(apiUrl('/api/auth/signup'), {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || 'Signup failed');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const verifyOtp = createAsyncThunk(
  'auth/verifyOtp',
  async ({ email, otp }, { rejectWithValue }) => {
    try {
      const response = await fetch(apiUrl('/api/auth/verify-otp'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || 'Verification failed');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const resendOtp = createAsyncThunk(
  'auth/resendOtp',
  async ({ email }, { rejectWithValue }) => {
    try {
      const response = await fetch(apiUrl('/api/auth/resend-otp'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || 'Failed to resend code');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password, portal }, { rejectWithValue }) => {
    try {
      const response = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, portal }),
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || 'Login failed');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const googleLoginUser = createAsyncThunk(
  'auth/googleLoginUser',
  async ({ code, credential }, { rejectWithValue }) => {
    try {
      const response = await fetch(apiUrl('/api/auth/google'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, credential }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        return rejectWithValue(data.message || 'Google sign-in failed');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Network error during Google sign-in');
    }
  }
);

export const fetchProfile = createAsyncThunk(
  'auth/fetchProfile',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token || getStoredToken();
      if (!token) return rejectWithValue('No token found');

      const response = await fetch(apiUrl('/api/auth/me'), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || 'Failed to fetch profile');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (formDataOrObject, { getState, rejectWithValue }) => {
    try {
      const currentUser = getState().auth.user;
      const isAdmin = currentUser?.role === 'admin';
      const isFormData = formDataOrObject instanceof FormData;

      if (isAdmin) {
        const headers = {};
        if (!isFormData) headers['Content-Type'] = 'application/json';
        const response = await fetch(
          apiUrl('/api/admin-auth/profile'),
          buildAdminRequestInit({
            method: 'PATCH',
            headers,
            body: isFormData ? formDataOrObject : JSON.stringify(formDataOrObject)
          })
        );
        const data = await response.json();
        if (!response.ok) {
          return rejectWithValue(data.message || 'Failed to update admin profile');
        }
        if (data.csrfToken) {
          setAdminCsrfToken(data.csrfToken);
        }
        return data;
      }

      const token = getState().auth.token || getStoredToken();
      if (!token) return rejectWithValue('No token found');

      const headers = {
        'Authorization': `Bearer ${token}`
      };
      if (!isFormData) {
        headers['Content-Type'] = 'application/json';
      }

      const response = await fetch(apiUrl('/api/auth/update-me'), {
        method: 'PATCH',
        headers,
        body: isFormData ? formDataOrObject : JSON.stringify(formDataOrObject),
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || 'Failed to update profile');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const sendPasswordResetEmail = createAsyncThunk(
  'auth/sendPasswordResetEmail',
  async ({ email }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token || getStoredToken();
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetch(apiUrl('/api/auth/forgot-password'), {
        method: 'POST',
        headers,
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || 'Failed to send reset link');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const resetPasswordWithToken = createAsyncThunk(
  'auth/resetPasswordWithToken',
  async ({ token, password }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/reset-password/${token}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || 'Failed to reset password');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  user: null,
  token: getStoredToken(),
  pendingEmail: getStoredPendingEmail(),
  loading: false,
  error: null,
  success: false,
  verificationSuccess: false,
  resendSuccess: false,
  loginSuccess: false,
  updateSuccess: false,
  resetEmailSent: false,
  passwordResetSuccess: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    resetState: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
      state.verificationSuccess = false;
      state.resendSuccess = false;
      state.loginSuccess = false;
      state.updateSuccess = false;
      state.resetEmailSent = false;
      state.passwordResetSuccess = false;
    },
    setPendingEmail: (state, action) => {
      state.pendingEmail = action.payload;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
    setAdminUser: (state, action) => {
      // Admin sessions live strictly in HttpOnly cookies — never store admin tokens in localStorage
      state.user = action.payload || null;
      state.token = null;
      state.loginSuccess = Boolean(action.payload);
      state.error = null;
      localStorage.removeItem('token');
    },
    logout: (state) => {
      const prevToken = state.token || localStorage.getItem('token');
      if (prevToken) {
        fetch(apiUrl('/api/auth/logout'), {
          method: 'POST',
          headers: { Authorization: `Bearer ${prevToken}` }
        }).catch(() => {});
      }
      state.user = null;
      state.token = null;
      state.loginSuccess = false;
      state.success = false;
      clearAdminCsrfToken();
      localStorage.removeItem('token');
    }
  },
  extraReducers: (builder) => {
    builder
      // Signup
      .addCase(signupUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.loading = false;
        // Strictly DO NOT log in or store a user/token until OTP verification + login succeed
        state.user = null;
        state.token = null;
        localStorage.removeItem('token');
        const nextEmail = action.payload?.data?.email || action.payload?.data?.user?.email || '';
        state.pendingEmail = nextEmail;
        if (nextEmail) {
          sessionStorage.setItem('ec_pending_verify_email', nextEmail);
        }
        state.success = true;
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Verify OTP
      .addCase(verifyOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.verificationSuccess = false;
      })
      .addCase(verifyOtp.fulfilled, (state) => {
        state.loading = false;
        // Keep user logged out after verification until they explicitly sign in on /login
        state.user = null;
        state.token = null;
        state.pendingEmail = '';
        localStorage.removeItem('token');
        sessionStorage.removeItem('ec_pending_verify_email');
        state.verificationSuccess = true;
      })
      .addCase(verifyOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.verificationSuccess = false;
      })
      // Resend OTP
      .addCase(resendOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.resendSuccess = false;
      })
      .addCase(resendOtp.fulfilled, (state) => {
        state.loading = false;
        state.resendSuccess = true;
      })
      .addCase(resendOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.resendSuccess = false;
      })
      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.loginSuccess = false;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        const loggedUser = action.payload?.data?.user;
        if (loggedUser && (loggedUser.isVerified || loggedUser.role === 'admin') && action.payload?.token) {
          state.user = loggedUser;
          state.token = action.payload.token;
          state.loginSuccess = true;
          localStorage.setItem('token', action.payload.token);
        } else {
          state.user = null;
          state.token = null;
          state.loginSuccess = false;
          localStorage.removeItem('token');
        }
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.loginSuccess = false;
      })
      // Customer Google Sign-In / Sign-Up
      .addCase(googleLoginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.loginSuccess = false;
      })
      .addCase(googleLoginUser.fulfilled, (state, action) => {
        state.loading = false;
        const loggedUser = action.payload?.data?.user;
        if (loggedUser && loggedUser.role !== 'admin' && loggedUser.isVerified && action.payload?.token) {
          state.user = loggedUser;
          state.token = action.payload.token;
          state.loginSuccess = true;
          localStorage.setItem('token', action.payload.token);
        } else {
          state.user = null;
          state.token = null;
          state.loginSuccess = false;
          localStorage.removeItem('token');
        }
      })
      .addCase(googleLoginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.loginSuccess = false;
      })
      // Fetch Profile
      .addCase(fetchProfile.fulfilled, (state, action) => {
        const fetchedUser = action.payload?.data?.user;
        if (fetchedUser && (fetchedUser.isVerified || fetchedUser.role === 'admin')) {
          state.user = fetchedUser;
        } else {
          state.user = null;
          state.token = null;
          localStorage.removeItem('token');
        }
      })
      .addCase(fetchProfile.rejected, (state) => {
        state.user = null;
        state.token = null;
        localStorage.removeItem('token');
      })
      // Update Profile
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.updateSuccess = false;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.data.user;
        state.updateSuccess = true;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.updateSuccess = false;
      })
      // Send Password Reset Email
      .addCase(sendPasswordResetEmail.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.resetEmailSent = false;
      })
      .addCase(sendPasswordResetEmail.fulfilled, (state, action) => {
        state.loading = false;
        state.resetEmailSent = true;
        if (state.user && Array.isArray(action.payload?.passwordResetAttempts)) {
          state.user.passwordResetAttempts = action.payload.passwordResetAttempts;
        }
      })
      .addCase(sendPasswordResetEmail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.resetEmailSent = false;
      })
      // Reset Password With Token (never auto-logs in; requires explicit login + MFA for admins)
      .addCase(resetPasswordWithToken.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.passwordResetSuccess = false;
      })
      .addCase(resetPasswordWithToken.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.passwordResetSuccess = true;
        localStorage.removeItem('token');
      })
      .addCase(resetPasswordWithToken.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.passwordResetSuccess = false;
      });
  },
});

export const { resetState, setPendingEmail, clearAuthError, setAdminUser, logout } = authSlice.actions;
export default authSlice.reducer;
