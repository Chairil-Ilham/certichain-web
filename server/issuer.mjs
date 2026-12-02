export const PENCATAT_RESMI = new Map([
  ['DUPoMPmu5Hbsh1RNHuc2VMV3GVCZkj8ZEZbybk5fRh4k', 'Admin Akademik Universitas Nusantara']
]);
export function namaPencatat(address) { return PENCATAT_RESMI.get(address) || ''; }