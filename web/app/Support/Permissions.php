<?php

namespace App\Support;

/**
 * Single source of truth for dashboard permissions and the default roles.
 * Labels are Arabic keys (translated in the UI with __/t()).
 */
class Permissions
{
    /** permission => [group, label] */
    public const ALL = [
        'orders.view' => ['الطلبات', 'عرض ومتابعة الطلبات'],
        'orders.create' => ['الطلبات', 'إدخال طلبات جديدة (ماسنجر/تليفون)'],
        'orders.edit' => ['الطلبات', 'تعديل بيانات الطلب والمنتجات والخصم'],
        'orders.status' => ['الطلبات', 'تغيير حالة الطلب (تأكيد، شحن، تحصيل…)'],
        'orders.delete' => ['الطلبات', 'حذف الطلبات'],
        'customers.view' => ['العملاء', 'عرض ملفات العملاء'],
        'customers.accounts' => ['العملاء', 'حسابات العميلات: تأكيد الرقم وكلمة سر مؤقتة'],
        'products.view' => ['المنتجات', 'عرض المنتجات'],
        'products.manage' => ['المنتجات', 'إضافة وتعديل المنتجات والألوان والصور والمخزون'],
        'finance.costs' => ['الماليات', 'رؤية التكلفة والأرباح'],
        'finance.expenses' => ['الماليات', 'تسجيل المصروفات والإيرادات'],
        'reports.view' => ['التقارير', 'عرض التقارير والداشبورد'],
        'content.manage' => ['المحتوى', 'تعديل محتوى وصور وأقسام المتجر (المحرر المرئي)'],
        'settings.manage' => ['الإعدادات', 'إعدادات المتجر والتصميم والشحن والدفع'],
        'users.manage' => ['الإعدادات', 'إدارة المستخدمين والصلاحيات'],
    ];

    /** role => [label, permissions] ; "owner" gets everything via Gate::before */
    public const ROLES = [
        'owner' => ['صاحبة البراند', ['*']],
        'manager' => ['مديرة', ['orders.view', 'orders.create', 'orders.edit', 'orders.status', 'customers.view', 'customers.accounts', 'products.view', 'products.manage', 'reports.view', 'content.manage']],
        'data_entry' => ['إدخال بيانات', ['orders.view', 'orders.create', 'customers.view', 'products.view']],
        'order_followup' => ['متابعة الطلبات', ['orders.view', 'orders.status', 'customers.view', 'customers.accounts']],
    ];

    public static function names(): array
    {
        return array_keys(self::ALL);
    }
}
