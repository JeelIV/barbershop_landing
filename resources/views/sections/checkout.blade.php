<section id="checkout" class="sec checkout">
    <div class="wrap split">
        <div>
            @include('partials.head')
            <div class="controls">
                <p id="tipLabel">Tip</p>
                <div class="chips" role="group" aria-labelledby="tipLabel">
                    @foreach ([0, 15, 18, 20] as $tip)
                        <button type="button" data-tip="{{ $tip }}" aria-pressed="{{ $tip === 15 ? 'true' : 'false' }}">{{ $tip ? $tip.'%' : 'No tip' }}</button>
                    @endforeach
                </div>
                <p id="addLabel">Add a product</p>
                <div class="chips" role="group" aria-labelledby="addLabel"><button type="button" data-pomade aria-pressed="false">Pomade, $18</button></div>
                <p id="payLabel">Paid with</p>
                <div class="chips" role="group" aria-labelledby="payLabel">
                    @foreach (['Cash', 'Card', 'Other'] as $method)
                        <button type="button" data-method="{{ $method }}" aria-pressed="{{ $loop->first ? 'true' : 'false' }}">{{ $method }}</button>
                    @endforeach
                </div>
                <button type="button" class="btn btn-ink" data-invoice>Create invoice</button>
            </div>
        </div>
        <div class="device-col">
            <div class="printer" data-drop>
                <div class="slot" aria-hidden="true"></div>
                <div class="receipt" data-receipt>
                    <b class="r-shop" data-bind="shop">Your Barbershop</b>
                    <span class="r-meta">Invoice for <span data-bind="client">Jordan</span>, served by <span data-bind="barber">Sam</span></span>
                    <dl>
                        <div><dt data-bind="service">Skin fade</dt><dd>$<span data-bind="price">35</span>.00</dd></div>
                        <div data-pomade-line hidden><dt>Pomade</dt><dd>$18.00</dd></div>
                        <div><dt>Sales tax <small>({{ (float) $settings['sales_tax_rate'] }}% sample)</small></dt><dd>$<span data-bind="tax">2.80</span></dd></div>
                        <div><dt>Tip</dt><dd>$<span data-bind="tip">5.25</span></dd></div>
                        <div class="total"><dt>Total</dt><dd>$<span data-bind="total">43.05</span></dd></div>
                    </dl>
                    <span class="r-meta">Paid by <span data-bind="method">Cash</span></span>
                    <span class="r-actions"><span><x-svg name="envelope-simple"/> Email</span><span><x-svg name="receipt"/> PDF</span></span>
                    <span class="stamp" data-stamp>Paid</span>
                </div>
            </div>
        </div>
    </div>
</section>
