import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      setAuth: (data) => {
        const auth = {
          user: data.user,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          isAuthenticated: true,
        };
        localStorage.setItem('agrimind_auth', JSON.stringify(auth));
        localStorage.setItem('user', JSON.stringify(data.user));
        set(auth);
      },

      logout: () => {
        console.log(localStorage.getItem("agrimind_auth"))
        localStorage.removeItem('agrimind_auth');
        localStorage.removeItem('user');
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
      },

      initFromStorage: () => {
        try {
          const raw = localStorage.getItem('agrimind_auth');
          if (raw) {
            const auth = JSON.parse(raw);
            set({ ...auth, isAuthenticated: !!auth.accessToken });
            return;
          }
          const legacy = localStorage.getItem('user');
          if (legacy) {
            const user = JSON.parse(legacy);
            set({ user, isAuthenticated: true });
          }
        } catch {
          // ignore
        }
      },
    }),
    { name: 'agrimind-auth-store' }
  )
);

export const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: 'system',
      setTheme: (theme) => {
        set({ theme });
        const root = document.documentElement;
        if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      },
      initTheme: () => {
        get().setTheme(get().theme);
      },
    }),
    { name: 'agrimind-theme' }
  )
);
