<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class LeadRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'shop_name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
            'barbers' => ['nullable', 'integer', 'min:1', 'max:200'],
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
            'consent.accepted' => 'Please tick the box so we are allowed to contact you.',
        ];
    }
}
