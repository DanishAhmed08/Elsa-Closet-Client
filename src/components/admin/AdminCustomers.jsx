import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Users,
  User,
  Activity,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Filter,
  Check,
  X,
  Trash2,
  Ban,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';

import {
  fetchAdminCustomers,
  fetchCustomerDetails,
  updateCustomerThunk,
  deleteCustomerHistoryThunk,
  deleteMultipleHistoryThunk,
  toggleBlockCustomerThunk,
  setSelectedCustomer
} from '../../store/adminSlice';

import adminCard2Bg from '../../assets/Admin Assets/Admin Card 2,4.PNG';
import verifiedTick from '../../assets/Admin Verified Tick.png';
import './AdminCustomers.css';
import { LIMITS, clampText } from '../../utils/validation';

const AdminCustomers = ({ globalSearchQuery = '' }) => {
  const dispatch = useDispatch();
  const { customersData, selectedCustomer, customersLoading } = useSelector(
    (state) => state.admin
  );

  // Filter & tab states
  const [activeTab, setActiveTab] = useState('registered'); // 'registered' | 'guests'
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Users');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedIds, setSelectedIds] = useState([]);

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    email: '',
    status: 'Active',
    role: 'user',
    isBlocked: false
  });
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

  // Confirmation Modal State (for Delete History and Block/Unblock)
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    type: '', // 'deleteSingle' | 'deleteBulk' | 'block'
    item: null,
    title: '',
    message: '',
    loading: false
  });

  const effectiveSearch = searchQuery.trim() || globalSearchQuery.trim();

  const queryParams = {
    type: activeTab,
    search: effectiveSearch,
    status: statusFilter === 'All Users' ? '' : statusFilter,
    page: currentPage,
    limit: rowsPerPage
  };

  // Fetch dynamic customers from backend
  useEffect(() => {
    dispatch(fetchAdminCustomers(queryParams));

    // Poll every 20s for live status updates
    const interval = setInterval(() => {
      dispatch(fetchAdminCustomers(queryParams));
    }, 20000);

    return () => clearInterval(interval);
  }, [dispatch, activeTab, effectiveSearch, statusFilter, currentPage, rowsPerPage]);

  const kpi = customersData?.kpi || {
    totalRegistered: '0',
    guestVisitors: '0',
    activeNow: '0',
    avgDuration: '0m 0s',
    growth: {
      registered: '0.0%',
      guests: '0.0%',
      duration: 'Real-time avg'
    }
  };

  const customersList = customersData?.customers || [];
  const pagination = customersData?.pagination || {
    total: 0,
    page: 1,
    limit: rowsPerPage,
    totalPages: 1
  };

  const activeCustomer =
    selectedCustomer && customersList.some((c) => c._id === selectedCustomer._id)
      ? (customersList.find((c) => c._id === selectedCustomer._id) || selectedCustomer)
      : customersList[0] || null;

  // Handle select all checkbox
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(customersList.map((c) => c._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Inspect customer in right panel
  const handleInspect = (customer) => {
    dispatch(setSelectedCustomer(customer));
    dispatch(fetchCustomerDetails(customer._id));
  };

  // Open Edit Modal
  const handleOpenEditModal = (customer, e) => {
    if (e) e.stopPropagation();
    setEditingCustomer(customer);
    setEditFormData({
      name: customer.name || '',
      email: customer.email || '',
      status: customer.status || 'Active',
      role: 'user',
      isBlocked: customer.isBlocked || false
    });
    setSaveSuccessMsg('');
    setIsEditModalOpen(true);
  };

  // Submit Edit Modal
  const handleSaveCustomer = async (e) => {
    e.preventDefault();
    if (!editingCustomer) return;

    try {
      await dispatch(
        updateCustomerThunk({
          id: editingCustomer._id,
          customerData: editFormData
        })
      ).unwrap();

      setSaveSuccessMsg('Customer updated successfully!');
      setTimeout(() => {
        setIsEditModalOpen(false);
        setSaveSuccessMsg('');
        dispatch(fetchAdminCustomers(queryParams));
      }, 600);
    } catch (err) {
      console.error('Update failed:', err);
    }
  };

  // Open Bulk Delete History confirmation
  const handleBulkDeleteHistory = () => {
    if (selectedIds.length === 0) return;
    setConfirmDialog({
      isOpen: true,
      type: 'deleteBulk',
      item: null,
      title: 'Delete Activity History',
      message: `Are you sure you want to delete the activity history for ${selectedIds.length} selected item(s)?\n\n(Important: Registered user accounts will remain completely preserved; only past activity logs are cleared.)`,
      loading: false
    });
  };

  // Open Single Delete History confirmation
  const handleSingleDelete = (customer, e) => {
    if (e) e.stopPropagation();
    setConfirmDialog({
      isOpen: true,
      type: 'deleteSingle',
      item: customer,
      title: 'Delete Activity History',
      message: `Are you sure you want to delete the activity history for ${customer.name}? Registered user accounts remain completely safe and intact; only their activity history will be deleted.`,
      loading: false
    });
  };

  // Open Block / Unblock confirmation
  const handleToggleBlock = (customer, e) => {
    if (e) e.stopPropagation();
    const willBlock = !customer.isBlocked;
    setConfirmDialog({
      isOpen: true,
      type: 'block',
      item: customer,
      title: willBlock ? 'Block Customer Account' : 'Unblock Customer Account',
      message: willBlock
        ? `Are you sure you want to block ${customer.name}? When they attempt to log in, they will be rejected with:\n\n"Your account has been blocked because you violated our community guidelines."`
        : `Are you sure you want to unblock ${customer.name}? They will be able to log in normally again.`,
      loading: false
    });
  };

  // Execute Confirmed Action
  const handleConfirmAction = async () => {
    setConfirmDialog((prev) => ({ ...prev, loading: true }));
    try {
      if (confirmDialog.type === 'deleteSingle' && confirmDialog.item) {
        await dispatch(deleteCustomerHistoryThunk(confirmDialog.item._id)).unwrap();
        setSelectedIds((prev) => prev.filter((id) => id !== confirmDialog.item._id));
        if (selectedCustomer?._id === confirmDialog.item._id) {
          dispatch(setSelectedCustomer(null));
        }
      } else if (confirmDialog.type === 'deleteBulk') {
        await dispatch(deleteMultipleHistoryThunk(selectedIds)).unwrap();
        setSelectedIds([]);
        if (selectedIds.includes(selectedCustomer?._id)) {
          dispatch(setSelectedCustomer(null));
        }
      } else if (confirmDialog.type === 'block' && confirmDialog.item) {
        const willBlock = !confirmDialog.item.isBlocked;
        await dispatch(
          toggleBlockCustomerThunk({
            id: confirmDialog.item._id,
            isBlocked: willBlock
          })
        ).unwrap();
      }

      dispatch(fetchAdminCustomers(queryParams));
      setConfirmDialog({ isOpen: false, type: '', item: null, title: '', message: '', loading: false });
    } catch (err) {
      console.error('Action failed:', err);
      setConfirmDialog((prev) => ({ ...prev, loading: false }));
    }
  };

  // Compute dynamic page numbers for pagination
  const totalPages = Math.max(1, pagination.totalPages || 1);
  const pageNumbers = [];
  for (let i = 1; i <= Math.min(totalPages, 5); i++) {
    pageNumbers.push(i);
  }

  const startRange = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endRange = Math.min(pagination.total, pagination.page * pagination.limit);

  return (
    <div className="admin-customers-page">
      {/* ====================================================================
          1. TOP 4 DYNAMIC KPI CARDS
          ==================================================================== */}
      <section className="cust-kpi-grid">
        {/* Card 1: Total Registered Users */}
        <div
          className="cust-kpi-card with-silk-bg"
          style={{ backgroundImage: `url("${adminCard2Bg}")` }}
        >
          <div className="cust-kpi-content">
            <div className="cust-kpi-header-row">
              <span className="cust-kpi-icon-pill">
                <User size={18} />
              </span>
              <span className="cust-kpi-label">Total Registered Users</span>
            </div>
            <div className="cust-kpi-value">{kpi.totalRegistered}</div>
            <div className="cust-kpi-subtext">
              <span className="cust-growth-tag">{kpi.growth?.registered || '0.0%'}</span> from last month
            </div>
          </div>
        </div>

        {/* Card 2: Guest Visitors */}
        <div
          className="cust-kpi-card with-silk-bg"
          style={{ backgroundImage: `url("${adminCard2Bg}")` }}
        >
          <div className="cust-kpi-content">
            <div className="cust-kpi-header-row">
              <span className="cust-kpi-icon-pill">
                <Users size={18} />
              </span>
              <span className="cust-kpi-label">Guest Visitors</span>
            </div>
            <div className="cust-kpi-value">{kpi.guestVisitors}</div>
            <div className="cust-kpi-subtext">
              <span className="cust-growth-tag">{kpi.growth?.guests || '0.0%'}</span> from last month
            </div>
          </div>
        </div>

        {/* Card 3: Active Now */}
        <div
          className="cust-kpi-card with-silk-bg"
          style={{ backgroundImage: `url("${adminCard2Bg}")` }}
        >
          <div className="cust-kpi-content">
            <div className="cust-kpi-header-row">
              <span className="cust-kpi-icon-pill">
                <Activity size={18} />
              </span>
              <span className="cust-kpi-label">Active Now</span>
            </div>
            <div className="cust-kpi-value active-now-val">
              {kpi.activeNow}
              <span className="cust-pulse-dot" />
            </div>
            <div className="cust-kpi-subtext live-text">Live on website (last 15m)</div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          2. MAIN CONTENT SPLIT: LEFT TABLE + RIGHT INSPECTOR PANEL
          ==================================================================== */}
      <div className="cust-main-layout">
        {/* ── LEFT COLUMN: TABLE PANEL ── */}
        <div className="cust-table-panel">
          
          {/* Top Tabs: Registered Users vs Guest Visitors */}
          <div className="cust-tabs-bar">
            <button
              type="button"
              className={`cust-tab-pill ${activeTab === 'registered' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('registered');
                setCurrentPage(1);
                dispatch(setSelectedCustomer(null));
              }}
            >
              Registered Users ({kpi.totalRegistered})
            </button>
            <button
              type="button"
              className={`cust-tab-pill ${activeTab === 'guests' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('guests');
                setCurrentPage(1);
                dispatch(setSelectedCustomer(null));
              }}
            >
              Guest Visitors ({kpi.guestVisitors})
            </button>
          </div>

          {/* Filter Controls Row */}
          <div className="cust-filters-row">
            {/* Search Input */}
            <div className="cust-filter-search">
              <Search size={15} className="cust-filter-search-icon" />
              <input
                type="text"
                placeholder="Search by name, email or ID..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(clampText(e.target.value, LIMITS.SEARCH_MAX));
                  setCurrentPage(1);
                }}
                maxLength={LIMITS.SEARCH_MAX}
                className="cust-search-input-field"
              />
            </div>

            {/* Filter Dropdown 1: All Users / Status */}
            <div className="cust-select-wrapper">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="cust-select-dropdown"
              >
                <option value="All Users">All Users</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
              <ChevronDown size={14} className="cust-select-chevron" />
            </div>

            {/* Delete History Button */}
            <button
              type="button"
              className={`cust-delete-history-btn ${selectedIds.length > 0 ? 'active' : ''}`}
              onClick={handleBulkDeleteHistory}
              title={
                selectedIds.length > 0
                  ? `Delete activity history for ${selectedIds.length} selected items`
                  : 'Select checkboxes in the table to delete activity history'
              }
              disabled={selectedIds.length === 0}
            >
              <Trash2 size={13} />
              <span>
                {selectedIds.length > 0
                  ? `Delete History (${selectedIds.length})`
                  : 'Delete History'}
              </span>
            </button>

            {/* Reset Filters Button */}
            <button
              type="button"
              className="cust-filter-btn"
              title="Reset Filters"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('All Users');
                setCurrentPage(1);
              }}
            >
              <Filter size={15} />
            </button>
          </div>

          {/* Table Container Card */}
          <div className="cust-table-card">
            <div className="cust-table-scroll">
              <table className="cust-data-table">
                <thead>
                  <tr>
                    <th className="cust-th-checkbox">
                      <input
                        type="checkbox"
                        checked={
                          customersList.length > 0 &&
                          selectedIds.length === customersList.length
                        }
                        onChange={handleSelectAll}
                        className="cust-custom-checkbox"
                      />
                    </th>
                    <th className="cust-th">User</th>
                    <th className="cust-th">Status</th>
                    <th className="cust-th">Last Active</th>
                    <th className="cust-th">Joined</th>
                    <th className="cust-th cust-th-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customersLoading && customersList.length === 0 ? (
                    [1, 2, 3, 4, 5, 6].map((idx) => (
                      <tr key={`skel-cust-${idx}`} className="cust-table-row cust-skel-tr">
                        <td className="cust-td-checkbox">
                          <div className="cust-skel-bone" style={{ width: 16, height: 16, borderRadius: 4 }} />
                        </td>
                        <td className="cust-td cust-td-user">
                          <div className="cust-user-profile-cell">
                            <div className="cust-skel-bone" style={{ width: 34, height: 34, borderRadius: '50%', flexShrink: 0 }} />
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                              <div className="cust-skel-bone" style={{ width: 100, height: 13, borderRadius: 4 }} />
                              <div className="cust-skel-bone" style={{ width: 135, height: 10, borderRadius: 4 }} />
                            </div>
                          </div>
                        </td>
                        <td className="cust-td">
                          <div className="cust-skel-bone" style={{ width: 62, height: 20, borderRadius: 9999 }} />
                        </td>
                        <td className="cust-td">
                          <div className="cust-skel-bone" style={{ width: 85, height: 12, borderRadius: 4 }} />
                        </td>
                        <td className="cust-td">
                          <div className="cust-skel-bone" style={{ width: 80, height: 12, borderRadius: 4 }} />
                        </td>
                        <td className="cust-td cust-td-actions">
                          <div className="cust-skel-bone" style={{ width: 52, height: 20, borderRadius: 6 }} />
                        </td>
                      </tr>
                    ))
                  ) : customersList.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="cust-empty-td">
                        No {activeTab === 'guests' ? 'guest visitors' : 'registered users'} found.
                      </td>
                    </tr>
                  ) : (
                    customersList.map((cust) => {
                      const isSelected = selectedIds.includes(cust._id);
                      const isInspected = activeCustomer?._id === cust._id;

                      return (
                        <tr
                          key={cust._id}
                          className={`cust-table-row ${isInspected ? 'active-inspected' : ''}`}
                          onClick={() => handleInspect(cust)}
                        >
                          {/* Checkbox */}
                          <td
                            className="cust-td-checkbox"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleToggleSelect(cust._id)}
                              className="cust-custom-checkbox"
                            />
                          </td>

                          {/* User Avatar + Name + Email */}
                          <td className="cust-td cust-td-user">
                            <div className="cust-user-profile-cell">
                              {cust.avatar && cust.avatar !== 'default-profile.png' ? (
                                <img
                                  src={cust.avatar}
                                  alt={cust.name}
                                  className="cust-avatar-img"
                                />
                              ) : (
                                <div className="cust-avatar-fallback">
                                  {cust.name ? cust.name.charAt(0).toUpperCase() : 'G'}
                                </div>
                              )}
                              <div className="cust-user-meta">
                                <span className="cust-user-name">{cust.name}</span>
                                <span className="cust-user-email">{cust.email}</span>
                              </div>
                            </div>
                          </td>

                          {/* Status */}
                          <td className="cust-td">
                            <span
                              className={`cust-status-badge ${
                                cust.isBlocked
                                  ? 'blocked'
                                  : cust.status === 'Active'
                                  ? 'active'
                                  : 'inactive'
                              }`}
                            >
                              <span className="cust-status-bullet" />
                              {cust.isBlocked ? 'Blocked' : cust.status}
                            </span>
                          </td>

                          {/* Last Active */}
                          <td className="cust-td cust-td-muted">
                            {cust.lastActive}
                          </td>

                          {/* Joined Date */}
                          <td className="cust-td cust-td-muted">
                            {cust.joinedDate || 'N/A'}
                          </td>

                          {/* Actions */}
                          <td
                            className="cust-td cust-td-actions"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="cust-action-buttons">
                              <button
                                type="button"
                                className="cust-action-icon-btn"
                                title="View details"
                                onClick={() => handleInspect(cust)}
                              >
                                <Eye size={15} />
                              </button>
                              <button
                                type="button"
                                className="cust-action-icon-btn"
                                title="Edit customer"
                                onClick={(e) => handleOpenEditModal(cust, e)}
                              >
                                <Pencil size={15} />
                              </button>
                              {!cust.isGuest && (
                                <button
                                  type="button"
                                  className={`cust-action-icon-btn ${cust.isBlocked ? 'cust-action-unblock' : 'cust-action-block'}`}
                                  title={cust.isBlocked ? 'Unblock user' : 'Block user from logging in'}
                                  onClick={(e) => handleToggleBlock(cust, e)}
                                >
                                  {cust.isBlocked ? (
                                    <ShieldCheck size={15} color="#BF726F" />
                                  ) : (
                                    <Ban size={15} color="#8B4346" />
                                  )}
                                </button>
                              )}
                              <button
                                type="button"
                                className="cust-action-icon-btn cust-action-delete"
                                title="Delete activity history"
                                onClick={(e) => handleSingleDelete(cust, e)}
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Dynamic Pagination Row */}
            <div className="cust-pagination-footer">
              <div className="cust-pagination-info">
                Showing {startRange}-{endRange} of {pagination.total}{' '}
                {activeTab === 'guests' ? 'visitors' : 'users'}
              </div>

              {/* Dynamic Number Buttons */}
              <div className="cust-pagination-pages">
                <button
                  type="button"
                  className="cust-page-arrow"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={16} />
                </button>

                {pageNumbers.map((num) => (
                  <button
                    key={num}
                    type="button"
                    className={`cust-page-number ${currentPage === num ? 'active' : ''}`}
                    onClick={() => setCurrentPage(num)}
                  >
                    {num}
                  </button>
                ))}

                {totalPages > 5 && (
                  <>
                    <span className="cust-page-ellipsis">...</span>
                    <button
                      type="button"
                      className={`cust-page-number ${currentPage === totalPages ? 'active' : ''}`}
                      onClick={() => setCurrentPage(totalPages)}
                    >
                      {totalPages}
                    </button>
                  </>
                )}

                <button
                  type="button"
                  className="cust-page-arrow"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  <ChevronRight size={16} />
                </button>
              </div>

              {/* Rows Per Page Dropdown */}
              <div className="cust-rows-dropdown-wrapper">
                <span className="cust-rows-label">Rows per page:</span>
                <select
                  value={rowsPerPage}
                  onChange={(e) => {
                    setRowsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="cust-rows-select"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
                <ChevronDown size={14} className="cust-rows-chevron" />
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT COLUMN: DYNAMIC INSPECTOR PANEL ── */}
        <aside className="cust-inspector-panel">
          <div className="cust-inspector-card">
            {activeCustomer ? (
              <>
                {/* Header: Avatar, Name + Verified Tick, Email, ID, Status, Joined */}
                <div className="cust-insp-header">
                  <div className="cust-insp-avatar-wrapper">
                    {activeCustomer.avatar && activeCustomer.avatar !== 'default-profile.png' ? (
                      <img
                        src={activeCustomer.avatar}
                        alt={activeCustomer.name}
                        className="cust-insp-avatar-img"
                      />
                    ) : (
                      <div className="cust-insp-avatar-fallback">
                        {activeCustomer.name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                    )}
                  </div>

                  <div className="cust-insp-user-details">
                    <div className="cust-insp-name-row">
                      <h3 className="cust-insp-user-name">{activeCustomer.name}</h3>
                      {!activeCustomer.isGuest && (
                        <img
                          src={verifiedTick}
                          alt="Verified"
                          className="cust-insp-verified-badge"
                        />
                      )}
                    </div>
                    <div className="cust-insp-user-email" title={activeCustomer.email}>
                      {activeCustomer.email}
                    </div>
                    <div className="cust-insp-id-badge">
                      {activeCustomer.isGuest ? 'Visitor ID: ' : 'User ID: '}
                      {activeCustomer.customUserId}
                    </div>
                  </div>

                  <div className="cust-insp-status-col">
                    <span
                      className={`cust-status-badge ${
                        activeCustomer.isBlocked
                          ? 'blocked'
                          : activeCustomer.status === 'Active'
                          ? 'active'
                          : 'inactive'
                      }`}
                    >
                      <span className="cust-status-bullet" />
                      {activeCustomer.isBlocked ? 'Blocked' : activeCustomer.status}
                    </span>
                    <span className="cust-insp-joined">
                      Joined: {activeCustomer.joinedDate || 'N/A'}
                    </span>
                  </div>
                </div>

                {/* Clean Customer Account Details (No Device / IP / Pages Viewed tracking) */}
                <div className="cust-insp-tab-content">
                  <h4 className="cust-insp-section-title">Customer Details</h4>
                  <div className="cust-device-spec-box">
                    <div className="cust-device-spec-row">
                      <span className="cust-spec-label">Full Name:</span>
                      <span className="cust-spec-val">{activeCustomer.name}</span>
                    </div>
                    <div className="cust-device-spec-row">
                      <span className="cust-spec-label">Email:</span>
                      <span className="cust-spec-val">{activeCustomer.email}</span>
                    </div>
                    <div className="cust-device-spec-row">
                      <span className="cust-spec-label">Account Type:</span>
                      <span className="cust-spec-val">
                        {activeCustomer.isGuest ? 'Guest Visitor' : 'Registered Member'}
                      </span>
                    </div>
                    <div className="cust-device-spec-row">
                      <span className="cust-spec-label">Account Status:</span>
                      <span className="cust-spec-val">
                        {activeCustomer.isBlocked ? 'Blocked' : activeCustomer.status}
                      </span>
                    </div>
                    <div className="cust-device-spec-row">
                      <span className="cust-spec-label">Joined Date:</span>
                      <span className="cust-spec-val">{activeCustomer.joinedDate || 'N/A'}</span>
                    </div>
                    <div className="cust-device-spec-row">
                      <span className="cust-spec-label">Last Active:</span>
                      <span className="cust-spec-val">{activeCustomer.lastActive || 'N/A'}</span>
                    </div>
                  </div>

                  <div className="cust-insp-actions-group">
                    <button
                      type="button"
                      className="cust-btn-primary full-width"
                      onClick={(e) => handleOpenEditModal(activeCustomer, e)}
                    >
                      <Pencil size={14} />
                      <span>Edit Customer Profile</span>
                    </button>

                    {!activeCustomer.isGuest && (
                      <button
                        type="button"
                        className={`cust-insp-btn-block ${activeCustomer.isBlocked ? 'unblock' : 'block'}`}
                        onClick={() => handleToggleBlock(activeCustomer)}
                      >
                        {activeCustomer.isBlocked ? <ShieldCheck size={14} /> : <Ban size={14} />}
                        <span>
                          {activeCustomer.isBlocked
                            ? 'Unblock Customer Account'
                            : 'Block Customer Account'}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      className="cust-insp-btn-delete"
                      onClick={() => handleSingleDelete(activeCustomer)}
                    >
                      <Trash2 size={14} />
                      <span>Delete Activity History</span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="cust-insp-empty">
                <Users size={32} />
                <p>No customer selected yet.</p>
                <span style={{ fontSize: '11px', color: '#A39191', maxWidth: '260px', lineHeight: '1.4' }}>
                  Select any customer from the list to view or manage their account details.
                </span>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* ====================================================================
          3. EDIT CUSTOMER MODAL (Dynamic Backend Sync)
          ==================================================================== */}
      {isEditModalOpen && (
        <div className="cust-modal-backdrop" onClick={() => setIsEditModalOpen(false)}>
          <div
            className="cust-modal-box"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="cust-modal-header">
              <div>
                <h3 className="cust-modal-title">Edit Customer</h3>
                <p className="cust-modal-subtitle">
                  Update customer details and permissions in real-time.
                </p>
              </div>
              <button
                type="button"
                className="cust-modal-close"
                onClick={() => setIsEditModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            {saveSuccessMsg && (
              <div className="cust-modal-alert-success">
                <Check size={16} />
                <span>{saveSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveCustomer} className="cust-modal-form">
              <div className="cust-form-group">
                <label className="cust-form-label">Full Name</label>
                <input
                  type="text"
                  required
                  value={editFormData.name}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      name: clampText(e.target.value, LIMITS.FULL_NAME_MAX)
                    })
                  }
                  maxLength={LIMITS.FULL_NAME_MAX}
                  className="cust-form-input"
                  placeholder="Enter full name"
                />
              </div>

              <div className="cust-form-group">
                <label className="cust-form-label">Email Address</label>
                <input
                  type="email"
                  required
                  value={editFormData.email}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      email: clampText(e.target.value, LIMITS.EMAIL_MAX)
                    })
                  }
                  maxLength={LIMITS.EMAIL_MAX}
                  className="cust-form-input"
                  placeholder="Enter email address"
                />
              </div>

              <div className="cust-form-row">
                <div className="cust-form-group half">
                  <label className="cust-form-label">Status</label>
                  <select
                    value={editFormData.status}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, status: e.target.value })
                    }
                    className="cust-form-select"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div className="cust-form-group half">
                  <label className="cust-form-label">Role</label>
                  <select
                    value={editFormData.role}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, role: e.target.value })
                    }
                    className="cust-form-select"
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              {editingCustomer && !editingCustomer.isGuest && (
                <div className="cust-form-group">
                  <label className="cust-form-label">Account Access & Guidelines</label>
                  <select
                    value={editFormData.isBlocked ? 'Blocked' : 'Allowed'}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, isBlocked: e.target.value === 'Blocked' })
                    }
                    className="cust-form-select"
                  >
                    <option value="Allowed">Allowed (Normal Login Access)</option>
                    <option value="Blocked">Blocked (Violated Community Guidelines)</option>
                  </select>
                </div>
              )}

              <div className="cust-modal-actions">
                <button
                  type="button"
                  className="cust-btn-secondary"
                  onClick={() => setIsEditModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="cust-btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================
          4. CONFIRMATION MODAL (Delete History & Block User)
          ==================================================================== */}
      {confirmDialog.isOpen && (
        <div
          className="cust-modal-backdrop"
          onClick={() => !confirmDialog.loading && setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
        >
          <div
            className="cust-modal-box cust-confirm-box"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="cust-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    background:
                      confirmDialog.type === 'block' && !confirmDialog.item?.isBlocked
                        ? 'rgba(139, 67, 70, 0.12)'
                        : 'rgba(183, 110, 105, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color:
                      confirmDialog.type === 'block' && !confirmDialog.item?.isBlocked
                        ? '#8B4346'
                        : '#B76E69',
                    flexShrink: 0
                  }}
                >
                  {confirmDialog.type === 'block' ? <AlertTriangle size={18} /> : <Trash2 size={18} />}
                </span>
                <h3 className="cust-modal-title" style={{ fontSize: '16.5px' }}>
                  {confirmDialog.title}
                </h3>
              </div>
              <button
                type="button"
                className="cust-modal-close"
                disabled={confirmDialog.loading}
                onClick={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
              >
                <X size={18} />
              </button>
            </div>

            <p
              style={{
                fontFamily: "var(--font-secondary)",
                fontSize: '12.5px',
                color: '#4A3C3C',
                lineHeight: '1.5',
                whiteSpace: 'pre-line',
                margin: '4px 0 12px'
              }}
            >
              {confirmDialog.message}
            </p>

            <div className="cust-modal-actions">
              <button
                type="button"
                className="cust-btn-secondary"
                disabled={confirmDialog.loading}
                onClick={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
              >
                Cancel
              </button>
              <button
                type="button"
                className="cust-btn-primary"
                style={{
                  background:
                    confirmDialog.type === 'block' && !confirmDialog.item?.isBlocked
                      ? '#8B4346'
                      : '#B76E69'
                }}
                disabled={confirmDialog.loading}
                onClick={handleConfirmAction}
              >
                {confirmDialog.loading ? 'Processing...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomers;
