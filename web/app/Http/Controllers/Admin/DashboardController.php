<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Admin\DashboardStats;
use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response|RedirectResponse
    {
        $user = $request->user();

        // staff who only manage the catalogue have nothing to see on the home page
        if (! $user->can('orders.view') && ! $user->can('reports.view')) {
            return redirect()->route($user->can('products.view') ? 'admin.products.index' : 'home');
        }

        return Inertia::render('admin/dashboard', [
            'stats' => (new DashboardStats)->for($user),
            'statuses' => Order::STATUSES,
        ]);
    }
}
