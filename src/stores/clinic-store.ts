import { create } from "zustand"
import { persist } from "zustand/middleware"

interface ClinicStore {
  activeClinicId: string | null
  setActiveClinicId: (id: string | null) => void
}

export const useClinicStore = create<ClinicStore>()(
  persist(
    (set) => ({
      activeClinicId: null,
      setActiveClinicId: (id) => set({ activeClinicId: id }),
    }),
    {
      name: "tyv-clinic",
      partialize: (state) => ({ activeClinicId: state.activeClinicId }),
    }
  )
)