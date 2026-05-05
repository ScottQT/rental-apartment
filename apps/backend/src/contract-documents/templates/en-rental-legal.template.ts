/** English house rental agreement — mirrors the Vietnam legal-style template structure; TipTap HTML. */

export const EN_RENTAL_LEGAL_TEMPLATE_NAME =
  "House rental agreement (English – legal reference)";

export const EN_RENTAL_LEGAL_TEMPLATE_HTML = `<h1>RESIDENTIAL LEASE AGREEMENT</h1>
<p>Today, the parties below enter into this house rental agreement (the <strong>« Agreement »</strong>) on the terms set out below, in good faith, as equals, and subject to applicable law.</p>

<h2>PARTIES</h2>

<h3>LESSOR (PARTY A)</h3>
<ul>
<li>Full name: <strong>{{landlord_name}}</strong></li>
<li>Permanent / temporary address: (as on ID, if applicable)</li>
<li>Phone / email: (as registered)</li>
</ul>

<h3>LESSEE (PARTY B)</h3>
<ul>
<li>Full name: <strong>{{tenant_name}}</strong></li>
<li>ID / passport number: <strong>{{tenant_id_number}}</strong></li>
<li>Contact address: (specify)</li>
</ul>

<h2>TERMS OF THE AGREEMENT</h2>

<h3>Article 1. Subject matter</h3>
<p>Party A agrees to lease to Party B, and Party B agrees to lease from Party A, the following premises for residential use / the purpose agreed by the parties:</p>
<ul>
<li><strong>Leased address:</strong> {{room_address}}</li>
<li><strong>Room / part leased:</strong> {{room_name}}</li>
<li>Condition at handover: (brief description; handover minutes may be attached).</li>
</ul>

<h3>Article 2. Term</h3>
<ul>
<li>Lease term: from <strong>{{start_date}}</strong> through <strong>{{end_date}}</strong>.</li>
<li>Unless extended by a written addendum, the Agreement ends as provided in Article 7.</li>
</ul>

<h3>Article 3. Rent and security deposit</h3>
<ul>
<li>Monthly rent: <strong>{{price}}</strong> VND per month (state whether inclusive or exclusive of taxes and fees, as agreed).</li>
<li>Security deposit: <strong>{{deposit}}</strong> VND.</li>
<li>The deposit does not bear interest; it is handled on termination as set out in Article 8.</li>
</ul>

<h3>Article 4. Payment method and due date</h3>
<ul>
<li>Party B shall pay rent <strong>before the {{rent_due_day}}</strong> day of each month (or on another cycle as agreed).</li>
<li>Payment method: cash / bank transfer (specify account details and reference).</li>
<li>If payment is late, Party A may remind Party B; if Party B still fails to pay after a reasonable period, Party A may take steps under this Agreement and applicable law.</li>
</ul>

<h3>Article 5. Party A’s rights and obligations</h3>
<ul>
<li>Ensure Party B’s lawful use of the leased premises under this Agreement and the law.</li>
<li>Maintain main structure and shared systems (if any) as agreed or per local practice.</li>
<li>Respect Party B’s lawful privacy during the lease.</li>
<li>Not enter Party B’s living space in violation of the law.</li>
</ul>

<h3>Article 6. Party B’s rights and obligations</h3>
<ul>
<li>Use the premises only for the agreed purpose; do not damage structure or endanger safety.</li>
<li>Pay rent, utilities, and service charges (if any) on time per meters or rules.</li>
<li>Keep the premises clean and orderly; comply with building rules (if any).</li>
<li>Not assign or sublet contrary to this Agreement or the law.</li>
</ul>

<h3>Article 7. Termination</h3>
<p>This Agreement ends if:</p>
<ul>
<li>The lease term expires and is not extended;</li>
<li>The parties agree in writing to terminate;</li>
<li>Either party materially breaches and fails to cure within a reasonable time after written notice (unless the law provides otherwise); or</li>
<li>Other cases provided by applicable law.</li>
</ul>

<h3>Article 8. Security deposit</h3>
<ul>
<li>On lawful termination, if Party B has performed its obligations and owes no rent or related charges, Party A shall return the deposit within the period agreed by the parties.</li>
<li>If Party B causes loss or owes amounts under this Agreement, Party A may set off reasonably against the deposit and return any balance.</li>
</ul>

<h3>Article 9. Disputes</h3>
<p>Disputes shall first be resolved by negotiation or mediation. If that fails, they shall be submitted to a competent court in Vietnam in accordance with the law.</p>

<h3>Article 10. General</h3>
<ul>
<li>This Agreement is effective from the date of signing and is made in … counterparts of equal legal effect; each party holds … copies.</li>
<li>Any addendum forms an integral part of this Agreement.</li>
<li>The parties undertake to perform their obligations in good faith.</li>
</ul>

<h2>SIGNATURES</h2>
<p><em>(Sign and print full name; fingerprints or notarization may be added as required.)</em></p>
<p><strong>PARTY A (Lessor)</strong></p>
<p>Full name: ………………………………</p>
<p>Signature: ………………………………</p>
<p><br /></p>
<p><strong>PARTY B (Lessee)</strong></p>
<p>Full name: ………………………………</p>
<p>Signature: ………………………………</p>`;
