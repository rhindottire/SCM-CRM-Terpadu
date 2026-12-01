<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Customer;
use App\Models\SupportTicket;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SupportTicketController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->query('status', 'all');

        $query = SupportTicket::with('customer')->latest('created_at');

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        $tickets = $query->get();
        $customers = Customer::orderBy('name')->get(['id', 'code', 'name']);

        return Inertia::render('CRM/Tickets', [
            'tickets' => $tickets,
            'customers' => $customers,
            'currentFilter' => $status,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'subject' => 'required|string|max:255',
            'description' => 'required|string',
            'priority' => 'required|in:rendah,sedang,tinggi,darurat',
            'assigned_to' => 'nullable|string|max:255',
        ]);

        $ticketNumber = 'TCK-' . date('Ymd') . '-' . str_pad((string) (SupportTicket::count() + 1), 4, '0', STR_PAD_LEFT);

        $ticket = SupportTicket::create([
            ...$validated,
            'ticket_number' => $ticketNumber,
            'status' => 'open',
        ]);

        ActivityLog::create([
            'user_name' => 'Tim CS',
            'role' => 'sales_cs',
            'action' => 'create_support_ticket',
            'module' => 'CRM-Support',
            'description' => "Membuka tiket keluhan baru {$ticket->ticket_number}: {$ticket->subject}.",
            'created_at' => now(),
        ]);

        return back()->with('success', "Tiket keluhan {$ticket->ticket_number} berhasil dibuat.");
    }

    public function updateStatus(Request $request, SupportTicket $ticket): RedirectResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:open,in_progress,resolved,closed',
            'resolution_notes' => 'nullable|string',
        ]);

        $updateData = [
            'status' => $validated['status'],
            'resolution_notes' => $validated['resolution_notes'] ?? $ticket->resolution_notes,
        ];

        if ($validated['status'] === 'resolved' && !$ticket->resolved_at) {
            $updateData['resolved_at'] = Carbon::now();
        }

        $ticket->update($updateData);

        ActivityLog::create([
            'user_name' => 'Tim CS',
            'role' => 'sales_cs',
            'action' => 'update_ticket_status',
            'module' => 'CRM-Support',
            'description' => "Memperbarui status tiket {$ticket->ticket_number} menjadi " . strtoupper($validated['status']) . ".",
            'created_at' => now(),
        ]);

        return back()->with('success', "Status tiket {$ticket->ticket_number} berhasil diperbarui.");
    }
}
