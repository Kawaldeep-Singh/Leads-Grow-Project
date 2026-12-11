'use client';

import { createContext, useContext } from 'react';

export type OpenLeadModal = (service?: string, source?: string) => void;

/** Lets any section of a service page open that page's lead-capture modal. */
export const LeadModalContext = createContext<OpenLeadModal>(() => {});

export const useOpenLeadModal = () => useContext(LeadModalContext);
