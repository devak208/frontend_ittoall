"use client"

import { createContext, useContext, useReducer, useEffect } from 'react';
import { apiService } from '../services/api';

// Device Context
const DeviceContext = createContext();

// Action types
const DEVICE_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  SET_PENDING_REQUESTS: 'SET_PENDING_REQUESTS',
  SET_APPROVED_DEVICES: 'SET_APPROVED_DEVICES',
  SET_DISABLED_DEVICES: 'SET_DISABLED_DEVICES',
  SET_REJECTED_DEVICES: 'SET_REJECTED_DEVICES',
  APPROVE_DEVICE: 'APPROVE_DEVICE',
  REJECT_DEVICE: 'REJECT_DEVICE',
  DISABLE_DEVICE: 'DISABLE_DEVICE',
  EXTEND_DEVICE: 'EXTEND_DEVICE',
  REMOVE_REQUEST: 'REMOVE_REQUEST',
  APPROVE_DISABLED_DEVICE: 'APPROVE_DISABLED_DEVICE',
};

// Initial state
const initialState = {
  pendingRequests: [],
  approvedDevices: [],
  disabledDevices: [],
  rejectedDevices: [],
  loading: false,
  error: null,
};

// Reducer
function deviceReducer(state, action) {
  switch (action.type) {
    case DEVICE_ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload };
    
    case DEVICE_ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, loading: false };
    
    case DEVICE_ACTIONS.SET_PENDING_REQUESTS:
      return { ...state, pendingRequests: action.payload, loading: false };
    
    case DEVICE_ACTIONS.SET_APPROVED_DEVICES:
      return { ...state, approvedDevices: action.payload, loading: false };
    
    case DEVICE_ACTIONS.SET_DISABLED_DEVICES:
      return { ...state, disabledDevices: action.payload, loading: false };
    
    case DEVICE_ACTIONS.SET_REJECTED_DEVICES:
      return { ...state, rejectedDevices: action.payload, loading: false };
    
    case DEVICE_ACTIONS.REMOVE_REQUEST:
      return {
        ...state,
        pendingRequests: state.pendingRequests.filter(req => req.androidId !== action.payload)
      };
    
    case DEVICE_ACTIONS.APPROVE_DEVICE:
      return {
        ...state,
        pendingRequests: state.pendingRequests.filter(req => req.androidId !== action.payload.androidId),
        approvedDevices: [...state.approvedDevices, action.payload]
      };
    
    case DEVICE_ACTIONS.REJECT_DEVICE:
      return {
        ...state,
        pendingRequests: state.pendingRequests.filter(req => req.androidId !== action.payload),
        rejectedDevices: [...state.rejectedDevices, action.payload]
      };
    
    case DEVICE_ACTIONS.DISABLE_DEVICE:
      return {
        ...state,
        approvedDevices: state.approvedDevices.filter(device => device.androidId !== action.payload)
      };
    
    case DEVICE_ACTIONS.EXTEND_DEVICE:
      return {
        ...state,
        approvedDevices: state.approvedDevices.map(device =>
          device.androidId === action.payload.androidId ? action.payload : device
        )
      };
    
    case DEVICE_ACTIONS.APPROVE_DISABLED_DEVICE:
      return {
        ...state,
        disabledDevices: state.disabledDevices.filter(device => device.androidId !== action.payload.androidId),
        approvedDevices: [...state.approvedDevices, action.payload]
      };
    
    default:
      return state;
  }
}

// Provider component
export function DeviceProvider({ children }) {
  const [state, dispatch] = useReducer(deviceReducer, initialState);

  // Load pending requests
  const loadPendingRequests = async () => {
    try {
      dispatch({ type: DEVICE_ACTIONS.SET_LOADING, payload: true });
      const requests = await apiService.getPendingRequests();
      dispatch({ type: DEVICE_ACTIONS.SET_PENDING_REQUESTS, payload: requests });
    } catch (error) {
      dispatch({ type: DEVICE_ACTIONS.SET_ERROR, payload: error.message });
    }
  };

  // Load approved devices
  const loadApprovedDevices = async () => {
    try {
      dispatch({ type: DEVICE_ACTIONS.SET_LOADING, payload: true });
      const devices = await apiService.getApprovedDevices();
      dispatch({ type: DEVICE_ACTIONS.SET_APPROVED_DEVICES, payload: devices });
    } catch (error) {
      dispatch({ type: DEVICE_ACTIONS.SET_ERROR, payload: error.message });
    }
  };

  // Load disabled devices
  const loadDisabledDevices = async () => {
    try {
      dispatch({ type: DEVICE_ACTIONS.SET_LOADING, payload: true });
      const devices = await apiService.getDisabledDevices();
      dispatch({ type: DEVICE_ACTIONS.SET_DISABLED_DEVICES, payload: devices.data || [] });
    } catch (error) {
      dispatch({ type: DEVICE_ACTIONS.SET_ERROR, payload: error.message });
    }
  };

  // Load rejected devices
  const loadRejectedDevices = async () => {
    try {
      dispatch({ type: DEVICE_ACTIONS.SET_LOADING, payload: true });
      const devices = await apiService.getRejectedDevices();
      dispatch({ type: DEVICE_ACTIONS.SET_REJECTED_DEVICES, payload: devices.data || [] });
    } catch (error) {
      dispatch({ type: DEVICE_ACTIONS.SET_ERROR, payload: error.message });
    }
  };

  // Approve device
  const approveDevice = async (androidId, approvalData = {}) => {
    try {
      const response = await apiService.approveDevice(androidId, {
        actionBy: 'Admin',
        notes: 'Approved by admin',
        ...approvalData
      });
      
      dispatch({ type: DEVICE_ACTIONS.APPROVE_DEVICE, payload: response.data });
      return response;
    } catch (error) {
      dispatch({ type: DEVICE_ACTIONS.SET_ERROR, payload: error.message });
      throw error;
    }
  };

  // Reject device
  const rejectDevice = async (androidId, rejectionData = {}) => {
    try {
      const response = await apiService.rejectDevice(androidId, {
        actionBy: 'Admin',
        notes: 'Rejected by admin',
        ...rejectionData
      });
      
      dispatch({ type: DEVICE_ACTIONS.REJECT_DEVICE, payload: androidId });
      return response;
    } catch (error) {
      dispatch({ type: DEVICE_ACTIONS.SET_ERROR, payload: error.message });
      throw error;
    }
  };

  // Disable device (for approved devices)
  const disableDevice = async (androidId, notes = 'Disabled by admin') => {
    try {
      dispatch({ type: DEVICE_ACTIONS.SET_LOADING, payload: true });
      await apiService.disableDevice(androidId, notes);
      
      // Remove from approved devices
      dispatch({ type: DEVICE_ACTIONS.DISABLE_DEVICE, payload: androidId });
      dispatch({ type: DEVICE_ACTIONS.SET_LOADING, payload: false });
    } catch (error) {
      dispatch({ type: DEVICE_ACTIONS.SET_ERROR, payload: error.message });
      throw error;
    }
  };

  // Extend device approval
  const extendDevice = async (androidId, extensionData) => {
    try {
      const response = await apiService.extendApproval(androidId, extensionData);
      dispatch({ type: DEVICE_ACTIONS.EXTEND_DEVICE, payload: response.data });
      return response;
    } catch (error) {
      dispatch({ type: DEVICE_ACTIONS.SET_ERROR, payload: error.message });
      throw error;
    }
  };

  // Approve disabled device (move back to active)
  const approveDisabledDevice = async (androidId, approvalData = {}) => {
    try {
      dispatch({ type: DEVICE_ACTIONS.SET_LOADING, payload: true });
      const response = await apiService.approveDisabledDevice(androidId, {
        actionBy: 'Admin',
        notes: 'Re-approved from disabled devices by admin',
        ...approvalData
      });
      
      dispatch({ type: DEVICE_ACTIONS.APPROVE_DISABLED_DEVICE, payload: response.data });
      dispatch({ type: DEVICE_ACTIONS.SET_LOADING, payload: false });
      return response;
    } catch (error) {
      dispatch({ type: DEVICE_ACTIONS.SET_ERROR, payload: error.message });
      throw error;
    }
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: DEVICE_ACTIONS.SET_ERROR, payload: null });
  };

  const value = {
    ...state,
    loadPendingRequests,
    loadApprovedDevices,
    loadDisabledDevices,
    loadRejectedDevices,
    approveDevice,
    rejectDevice,
    disableDevice,
    extendDevice,
    approveDisabledDevice,
    clearError,
  };

  return (
    <DeviceContext.Provider value={value}>
      {children}
    </DeviceContext.Provider>
  );
}

// Custom hook to use device context
export function useDevices() {
  const context = useContext(DeviceContext);
  if (!context) {
    throw new Error('useDevices must be used within a DeviceProvider');
  }
  return context;
}
