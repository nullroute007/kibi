const plugin = require('tailwindcss/plugin');

module.exports = plugin(function ({ addComponents }) {
  addComponents({
    '.glass': {
      background: 'var(--glass-bg)',
      backdropFilter: 'blur(var(--blur)) saturate(180%)',
      WebkitBackdropFilter: 'blur(var(--blur)) saturate(180%)',
      border: '1px solid var(--line)',
      boxShadow: 'var(--edge-light), var(--edge-dark), var(--shadow-3)',
      borderRadius: '24px',
      position: 'relative',
      isolation: 'isolate',
    },
    '.glass-thick': {
      background: 'var(--glass-thick-bg)',
      backdropFilter: 'blur(var(--blur-thick)) saturate(180%)',
      WebkitBackdropFilter: 'blur(var(--blur-thick)) saturate(180%)',
      border: '1px solid var(--line)',
      boxShadow: 'var(--edge-light), var(--edge-dark), var(--shadow-4)',
      borderRadius: '24px',
      position: 'relative',
      isolation: 'isolate',
    },
    '.glass-thin': {
      background: 'var(--glass-thin-bg)',
      border: '1px solid var(--line)',
      boxShadow: 'var(--edge-light), var(--shadow-1)',
      borderRadius: '14px',
      position: 'relative',
    },
    '.glass-dock': {
      background: 'var(--glass-dock-bg)',
      backdropFilter: 'blur(var(--blur-dock)) saturate(180%)',
      WebkitBackdropFilter: 'blur(var(--blur-dock)) saturate(180%)',
      border: '1px solid var(--line)',
      boxShadow: 'var(--edge-light), var(--edge-dark), var(--shadow-3)',
      borderRadius: '24px',
      position: 'relative',
      isolation: 'isolate',
    },
    '.glass-solid': {
      background: 'var(--glass-solid-bg)',
      border: '1px solid var(--line)',
      boxShadow: 'var(--edge-light), var(--shadow-3)',
      borderRadius: '24px',
      position: 'relative',
    },
  });
});
