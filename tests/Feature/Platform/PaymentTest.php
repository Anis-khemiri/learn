<?php

namespace Tests\Feature\Platform;

use App\Domain\Commerce\Gateways\ManualGateway;
use App\Domain\Commerce\PaymentService;
use App\Models\ChildProfile;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\Concerns\BuildsPlatformData;
use Tests\TestCase;

class PaymentTest extends TestCase
{
    use BuildsPlatformData, RefreshDatabase;

    private function makeOrder(User $parent, Course $course, ChildProfile $child, float $total = 19.00): Order
    {
        $order = Order::create([
            'user_id' => $parent->id,
            'status' => 'pending',
            'subtotal' => $total,
            'discount_total' => 0,
            'tax_total' => 0,
            'total' => $total,
            'currency' => 'USD',
            'customer_email' => $parent->email,
            'customer_name' => $parent->name,
            'placed_at' => now(),
        ]);

        OrderItem::create([
            'order_id' => $order->id,
            'course_id' => $course->id,
            'name' => 'My First Arabic',
            'unit_price' => $total,
            'quantity' => 1,
            'discount_total' => 0,
            'total' => $total,
            'currency' => 'USD',
            'metadata' => [
                'child_ids' => [$child->id],
                'type' => 'course',
                'bundle_course_ids' => [],
            ],
        ]);

        return $order;
    }

    public function test_manual_gateway_never_reports_a_fake_success(): void
    {
        $parent = $this->makeParent();
        $course = $this->makeCourse();
        $child = $this->makeChild($parent);
        $order = $this->makeOrder($parent, $course, $child);

        $checkout = (new ManualGateway)->createCheckout($order);

        $this->assertSame('manual', $checkout['type']);
        $this->assertArrayHasKey('instructions', $checkout);
        $this->assertStringContainsString('verifies', $checkout['instructions']);
        $this->assertSame('pending', $order->fresh()->status);
    }

    public function test_an_order_cannot_be_marked_paid_with_the_wrong_amount(): void
    {
        $parent = $this->makeParent();
        $course = $this->makeCourse();
        $child = $this->makeChild($parent);
        $order = $this->makeOrder($parent, $course, $child, 19.00);

        $this->expectException(ValidationException::class);

        app(PaymentService::class)->markPaid($order, [
            'provider' => 'manual',
            'amount' => 9.00,
            'currency' => 'USD',
        ]);
    }

    public function test_verified_payment_grants_enrolment_and_is_idempotent(): void
    {
        $parent = $this->makeParent();
        $course = $this->publishCourse($this->makeCourse());
        $child = $this->makeChild($parent);
        $order = $this->makeOrder($parent, $course, $child, 19.00);

        $payments = app(PaymentService::class);

        $first = $payments->markPaid($order, [
            'provider' => 'manual',
            'amount' => 19.00,
            'currency' => 'USD',
            'method' => 'bank_transfer',
            'provider_payment_id' => 'REF-123',
        ]);

        $second = $payments->markPaid($order->fresh(), [
            'provider' => 'manual',
            'amount' => 19.00,
            'currency' => 'USD',
        ]);

        $this->assertSame($first->id, $second->id);
        $this->assertSame('paid', $order->fresh()->status);
        $this->assertSame(1, $order->payments()->count());

        $this->assertTrue(
            Enrollment::where('child_id', $child->id)
                ->where('course_id', $course->id)
                ->active()
                ->exists(),
        );
    }

    public function test_a_parent_cannot_mark_their_own_order_as_paid(): void
    {
        $parent = $this->makeParent();
        $course = $this->makeCourse();
        $child = $this->makeChild($parent);
        $order = $this->makeOrder($parent, $course, $child);

        $this->actingAs($parent)
            ->post(route('admin.orders.mark-paid', $order), [
                'amount' => 19,
                'currency' => 'USD',
                'method' => 'bank_transfer',
            ])
            ->assertForbidden();

        $this->assertSame('pending', $order->fresh()->status);
    }
}
