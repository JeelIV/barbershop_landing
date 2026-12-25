<?php

namespace App\Http\Requests;

use App\Support\Site;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LeadRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** The browser says its own time zone. An unknown one must never stop a request. */
    protected function prepareForValidation(): void
    {
        if (! in_array($this->input('timezone'), timezone_identifiers_list(\DateTimeZone::ALL_WITH_BC), true)) {
            $this->merge(['timezone' => null]);
        }
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'shop_name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
            'barbers' => ['nullable', 'integer', 'min:1', 'max:200'],
            'demo_day' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:today', 'before:+60 days'],
            'demo_time' => ['nullable', 'string', Rule::in(Site::demoTimes(Site::content()['settings']))],
            'timezone' => ['nullable', 'string'],
            'message' => ['nullable', 'string', 'max:1500'],
            'consent' => ['accepted'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Please enter your name.',
            'shop_name.required' => 'Please enter your shop name.',
            'email.required' => 'Please enter your email so we can reply.',
            'email.email' => 'Please check your email address.',
            'demo_day.*' => 'Please pick another day.',
            'demo_time.*' => 'Please pick another time.',
            'consent.accepted' => 'Please tick the box so we are allowed to contact you.',
        ];
    }
}
