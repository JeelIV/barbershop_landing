<?php

namespace App\Http\Controllers;

use App\Http\Requests\LeadRequest;
use App\Models\Lead;
use App\Support\Site;
use Illuminate\Support\Facades\Mail;
use Throwable;

class LeadController extends Controller
{
    public function store(LeadRequest $request)
    {
        // "website" is a hidden trap field: people never fill it, bots do.
        if (blank($request->input('website'))) {
            $lead = Lead::create($request->safe()->except('consent'));
            $this->notify($lead);
        }

        $message = 'Thank you. Your demo request is in.';

        return $request->expectsJson()
            ? response()->json(['message' => $message])
            : redirect()->to(url('/').'#demo')->with('lead_sent', $message);
    }

    /** A mail problem must never lose the lead or show the visitor an error. */
    private function notify(Lead $lead): void
    {
        $to = Site::content()['settings']['lead_notify_email'];

        if (! $to) {
            return;
        }

        try {
            $body = "Shop: {$lead->shop_name}\nName: {$lead->name}\nEmail: {$lead->email}\n"
                ."Phone: {$lead->phone}\nBarbers: {$lead->barbers}\n\n{$lead->message}";

            Mail::raw($body, fn ($mail) => $mail->to($to)->replyTo($lead->email)->subject('New demo request: '.$lead->shop_name));
        } catch (Throwable $e) {
            report($e);
        }
    }
}
