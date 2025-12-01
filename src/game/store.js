import { create } from 'zustand'

export const useGameStore = create((set) => ({
    health: 100,
    ammo: 30,
    maxAmmo: 30,
    bots: {},
    soundVolume: 0.5,
    isDead: false,
    decreaseAmmo: () => set((state) => ({ ammo: state.ammo - 1 })),
    reload: () => set((state) => ({ ammo: state.maxAmmo })),
    setBots: (bots) => set({ bots }),
    setSoundVolume: (volume) => set({ soundVolume: volume }),
    setIsDead: (isDead) => set({ isDead }),
    takeDamage: (amount) => set((state) => ({ health: Math.max(0, state.health - amount) })),
}))
