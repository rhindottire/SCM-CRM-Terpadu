<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class RoleSwitchController extends Controller
{
    public function switch(Request $request, string $role): RedirectResponse
    {
        $allowedRoles = ['admin_gudang', 'pembelian', 'sales_cs', 'pemilik'];

        if (!in_array($role, $allowedRoles, true)) {
            return back()->with('error', 'Peran tidak valid.');
        }

        $request->session()->put('active_role', $role);

        $roleNames = [
            'admin_gudang' => 'Admin Gudang (SCM Inventory)',
            'pembelian' => 'Tim Pembelian / Purchasing (SCM Procurement)',
            'sales_cs' => 'Tim Sales & CS (CRM)',
            'pemilik' => 'Pemilik / Owner (Executive KPI)',
        ];

        ActivityLog::create([
            'user_name' => 'Demo User',
            'role' => $role,
            'action' => 'switch_role',
            'module' => 'Sistem',
            'description' => 'Beralih tampilan aktif ke peran ' . ($roleNames[$role] ?? $role),
            'created_at' => now(),
        ]);

        return back()->with('success', 'Beralih ke peran: ' . ($roleNames[$role] ?? $role));
    }
}
