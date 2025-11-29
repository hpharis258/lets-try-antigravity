import { create } from 'zustand'

export const useGameStore = create((set) => ({
    health: 100,
    ammo: 30,
    maxAmmo: 30,

    decreaseAmmo: () => set((state) => ({ ammo: Math.max(0, state.ammo - 1) })),
    reload: () => set((state) => ({ ammo: state.maxAmmo })),
    takeDamage: (amount) => set((state) => ({ health: Math.max(0, state.health - amount) })),
}))
