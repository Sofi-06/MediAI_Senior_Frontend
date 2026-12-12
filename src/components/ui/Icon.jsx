export default function Icon({
  name,
  size = 24,
  ...props
}) {
  const shapes = {
    flash: <path d="m13 2-7 12h6l-1 8 7-13h-6Z" fill="currentColor" stroke="none" />,
    image: <><rect x="2" y="3" width="20" height="18" rx="3" /><circle cx="8" cy="9" r="2" /><path d="m3 18 5-5 4 4 4-7 6 8" /></>,
    medicines: <><rect x="7" y="2" width="10" height="4" rx="1" /><path d="M8 6v3l-3 3v9h14v-9l-3-3V6M9 15h6m-3-3v6" /></>,
    home: <><path d="m3 10 9-7 9 7M5 9v12h5v-7h4v7h5V9" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 2v6m10-6v6M3 11h18M8 15h2m4 0h2m-8 3h2" /></>,
    users: <><circle cx="9" cy="7" r="4" /><path d="M2 21v-2a7 7 0 0 1 14 0v2ZM16 3a4 4 0 0 1 0 8m3 3a7 7 0 0 1 3 6v1h-3" /></>,
    headset: <><path d="M4 13V11a8 8 0 0 1 16 0v7a4 4 0 0 1-4 4h-3" /><rect x="2" y="11" width="5" height="8" rx="2" /><rect x="17" y="11" width="5" height="8" rx="2" /></>,
    edit: <><path d="m16 3 5 5-13 13H3v-5ZM13 6l5 5" /></>,
    down: <path d="m5 9 7 7 7-7" />,
    user: <><circle cx="12" cy="7" r="4" /><path d="M4 21v-3a8 8 0 0 1 16 0v3Z" /></>,
    history: <><path d="M3 10a9 9 0 1 1 2 8M3 4v6h6" /><path d="M12 7v5l3 2" /></>,
    arrow: <path d="m9 5 7 7-7 7" />,
    back: <path d="m15 5-7 7 7 7" />,
    camera: <><path d="M8 5 6 8H3v12h18V8h-3l-2-3Z" /><circle cx="12" cy="13" r="4" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    logout: <path d="M9 4H4v16h5m5-13 5 5-5 5M8 12h12" />,
    pill: <path d="M5 19a6 6 0 0 1 0-8l6-6a6 6 0 0 1 8 8l-6 6a6 6 0 0 1-8 0Zm3-11 8 8" />,
    shield: <><path d="m12 3 9 4v6c0 5-9 9-9 9s-9-4-9-9V7Z" /><path d="m8 12 3 3 5-6" /></>,
    upload: <path d="M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6" />,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6m0-10v.1" /></>,
    sound: <path d="M4 9v6h4l5 4V5L8 9Zm12-1a7 7 0 0 1 0 8m3-11a11 11 0 0 1 0 14" />,
    refresh: <path d="M20 8a9 9 0 0 0-15-3L2 8m0-6v6h6m-4 8a9 9 0 0 0 15 3l3-3m0 6v-6h-6" />,
    phone: <path d="m5 3-3 3c0 8 8 16 16 16l3-3-5-5-3 2-5-5 2-3Z" />,
    x: <path d="m6 6 12 12M6 18 18 6" />,
    trash: <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" />,
    store: <path d="M3 10v11h18V10M2 10l2-7h16l2 7M2 10q2 5 5 0 2 5 5 0 2 5 5 0 3 5 5 0M12 14v5m-2-2h4" />,
    heart: <path d="M20 5c-4-4-8 1-8 1S8 1 4 5c-5 5 8 15 8 15S25 10 20 5Z" />
  };
  return <svg width={size} height={size} data-icon={name} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{shapes[name] || shapes.info}</svg>;
}
