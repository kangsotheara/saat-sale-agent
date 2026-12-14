const paths={
learn:'M2 4Q7 2 12 6Q17 2 22 4V19Q17 17 12 21Q7 17 2 19ZM12 6V21',
home:'M3 10 12 3l9 7v10q0 1-1 1h-5v-7H9v7H4q-1 0-1-1Z',
inbox:'M3 14 6 4h12l3 10v5q0 1-1 1H4q-1 0-1-1ZM3 13h5l2 3h4l2-3h5',
pipeline:'M4 4h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V5q0-1 1-1ZM9 4v16M15 4v16M5.5 8h1M11.5 8h1M17.5 8h1M5.5 12h1',
schedule:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4M8 14h.1m3.9 0h.1m3.9 0h.1M8 17h.1m3.9 0h.1',
bell:'M4 17c3-3 2-5 2-8a6 6 0 0 1 12 0c0 3-1 5 2 8H4Zm6 3a2.5 2.5 0 0 0 4 0',
down:'m6 9 6 6 6-6', next:'m9 6 6 6-6 6',prev:'m15 6-6 6 6 6',plus:'M5 12h14M12 5v14',x:'M5 5l14 14M19 5 5 19',
pin:'M12 22s8-7.4 8-13a8 8 0 1 0-16 0c0 5.6 8 13 8 13Zm3-13a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
call:'M5 3h3l2 5-2.5 2.5a15 15 0 0 0 6 6L16 14l5 2v3c0 4-8 1-13-3S0 3 5 3Z',
doc:'M6 3h8l5 5v12q0 1-1 1H6q-1 0-1-1V4q0-1 1-1Zm7 0v6h6M9 13h6m-6 4h5',
users:'M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M12.5 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM16 3.5a4 4 0 0 1 0 7.5m2 4a4 4 0 0 1 4 4v2',
box:'M3 7 12 2l9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
calc:'M6 2.5h12q2 0 2 2v15q0 2-2 2H6q-2 0-2-2v-15q0-2 2-2ZM8 7h8M8 11h.1m3.9 0h.1m3.9 0h.1M8 14.5h.1m3.9 0h.1m3.9 0h.1M8 18h.1m3.9 0h.1m3.9 0h.1',
chart:'M3 18 10 11l4 4 7-9m-7 0h7v7',
goal:'M22 12a10 10 0 1 1-10-10m6 10a6 6 0 1 1-6-6m0 6 6-6m3-4-4 1v4h4l2-4h-2Z',
check:'m5 12 5 5L20 6',search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2',
tools:'M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',
money:'M21 8H5a2 2 0 0 1 0-4h13v4M3 6v12a2 2 0 0 0 2 2h16V8m0 4h-5v4h5Z',
copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM4 16H3V3h13v1',
edit:'m4 16 13-13 4 4L8 20l-5 1ZM14 6l4 4',store:'M4 10v11h16V10M2 9l2-6h16l2 6q-2 5-5 1-3 4-5 0-3 4-5 0-3 4-5-1ZM9 21v-6h6v6',
chat:'M21 11a9 9 0 0 1-13 8l-5 2 1-5a9 9 0 1 1 17-5ZM8 10h8m-8 4h5'
}
export const icon=(id,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[id]}"/></svg>`
