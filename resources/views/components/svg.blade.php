@props(['name', 'duotone' => false])
@php
    $file = resource_path('svg/'.basename($name).($duotone ? '-duotone' : '').'.svg');
    if (! is_file($file)) {
        $file = resource_path('svg/check'.($duotone ? '-duotone' : '').'.svg');
    }
@endphp
{!! str_replace('<svg ', '<svg class="'.e('i '.$attributes->get('class')).'" aria-hidden="true" focusable="false" ', file_get_contents($file)) !!}
