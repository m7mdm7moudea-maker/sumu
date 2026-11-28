import type { Field } from './types';

/** Editor field: where a reviews section takes its content from. Default (also for layouts saved before this existed) = dashboard. */
export const reviewSourceField: Field = {
    kind: 'select',
    key: 'source',
    label: 'مصدر الآراء',
    hint: 'الآراء المميّزة (⭐) من صفحة «آراء العميلات» في الداشبورد بتظهر هنا، وبتتحكمي فيها من هناك.',
    options: [
        { value: 'dashboard', label: 'من صفحة آراء العميلات' },
        { value: 'manual', label: 'صور أختارها هنا' },
    ],
};
