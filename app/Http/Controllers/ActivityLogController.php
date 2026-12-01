<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ActivityLogController extends Controller
{
    public function index(Request $request): Response
    {
        $module = $request->query('module', 'all');

        $query = ActivityLog::latest('created_at');

        if ($module !== 'all') {
            $query->where('module', $module);
        }

        $logs = $query->limit(200)->get();

        return Inertia::render('ActivityLogs/Index', [
            'logs' => $logs,
            'currentModule' => $module,
        ]);
    }
}
