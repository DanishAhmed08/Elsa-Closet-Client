import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { buildAdminRequestInit } from '../utils/adminSession';
import { API_BASE_URL, apiUrl } from '../config/api';

export const fetchAdminStats = createAsyncThunk(
  'admin/fetchAdminStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(
        apiUrl('/api/admin/stats'),
        buildAdminRequestInit({ method: 'GET' })
      );

      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.message || 'Failed to fetch admin stats');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchAdminCustomers = createAsyncThunk(
  'admin/fetchAdminCustomers',
  async ({ type = 'registered', search = '', status = '', device = '', page = 1, limit = 10 }, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams({
        type,
        search,
        status,
        device,
        page: String(page),
        limit: String(limit)
      });

      const response = await fetch(
        `${API_BASE_URL}/api/admin/customers?${queryParams.toString()}`,
        buildAdminRequestInit({ method: 'GET' })
      );

      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.message || 'Failed to fetch customers');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchCustomerDetails = createAsyncThunk(
  'admin/fetchCustomerDetails',
  async (customerId, { rejectWithValue }) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/admin/customers/${customerId}`,
        buildAdminRequestInit({ method: 'GET' })
      );

      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.message || 'Failed to fetch customer details');
      }

      return data.customer;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateCustomerThunk = createAsyncThunk(
  'admin/updateCustomer',
  async ({ id, customerData }, { rejectWithValue }) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/admin/customers/${id}`,
        buildAdminRequestInit({
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(customerData)
        })
      );

      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.message || 'Failed to update customer');
      }

      return data.customer;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Delete single activity history (never deletes User accounts)
export const deleteCustomerHistoryThunk = createAsyncThunk(
  'admin/deleteCustomerHistory',
  async (id, { rejectWithValue }) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/admin/customers/${id}`,
        buildAdminRequestInit({ method: 'DELETE' })
      );

      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.message || 'Failed to delete activity history');
      }

      return { id, message: data.message };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Bulk delete activity history for multiple selected IDs
export const deleteMultipleHistoryThunk = createAsyncThunk(
  'admin/deleteMultipleHistory',
  async (ids, { rejectWithValue }) => {
    try {
      const response = await fetch(
        apiUrl('/api/admin/customers/delete-history'),
        buildAdminRequestInit({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids })
        })
      );

      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.message || 'Failed to delete history');
      }

      return { ids, message: data.message };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Block or unblock a registered customer account
export const toggleBlockCustomerThunk = createAsyncThunk(
  'admin/toggleBlockCustomer',
  async ({ id, isBlocked }, { rejectWithValue }) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/admin/customers/${id}/block`,
        buildAdminRequestInit({
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isBlocked })
        })
      );

      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.message || 'Failed to update customer block status');
      }

      return { id, isBlocked: data.isBlocked, status: data.status, message: data.message };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    stats: null,
    hasFetchedStats: false,
    loading: false,
    error: null,
    customersData: null,
    selectedCustomer: null,
    customersLoading: false,
    customersError: null,
    detailsLoading: false,
  },
  reducers: {
    setSelectedCustomer: (state, action) => {
      state.selectedCustomer = action.payload;
    },
    clearAdminState: (state) => {
      state.stats = null;
      state.hasFetchedStats = false;
      state.customersData = null;
      state.selectedCustomer = null;
      state.loading = false;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Stats
      .addCase(fetchAdminStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminStats.fulfilled, (state, action) => {
        state.loading = false;
        state.hasFetchedStats = true;
        state.stats = action.payload.data;
      })
      .addCase(fetchAdminStats.rejected, (state, action) => {
        state.loading = false;
        state.hasFetchedStats = true;
        state.error = action.payload;
      })
      // Customers
      .addCase(fetchAdminCustomers.pending, (state) => {
        state.customersLoading = true;
        state.customersError = null;
      })
      .addCase(fetchAdminCustomers.fulfilled, (state, action) => {
        state.customersLoading = false;
        state.customersData = action.payload;
        // Auto-select first customer if none currently selected
        if (!state.selectedCustomer && action.payload.customers?.length > 0) {
          state.selectedCustomer = action.payload.customers[0];
        }
      })
      .addCase(fetchAdminCustomers.rejected, (state, action) => {
        state.customersLoading = false;
        state.customersError = action.payload;
      })
      // Customer Details
      .addCase(fetchCustomerDetails.pending, (state) => {
        state.detailsLoading = true;
      })
      .addCase(fetchCustomerDetails.fulfilled, (state, action) => {
        state.detailsLoading = false;
        state.selectedCustomer = action.payload;
      })
      .addCase(fetchCustomerDetails.rejected, (state) => {
        state.detailsLoading = false;
      })
      // Update customer
      .addCase(updateCustomerThunk.fulfilled, (state, action) => {
        if (state.selectedCustomer && state.selectedCustomer._id === action.payload._id) {
          state.selectedCustomer = { ...state.selectedCustomer, ...action.payload };
        }
        if (state.customersData?.customers) {
          state.customersData.customers = state.customersData.customers.map(c =>
            c._id === action.payload._id ? { ...c, ...action.payload } : c
          );
        }
      });
  },
});

export const { setSelectedCustomer, clearAdminState } = adminSlice.actions;
export default adminSlice.reducer;
