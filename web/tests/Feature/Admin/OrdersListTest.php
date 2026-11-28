<?php

namespace Tests\Feature\Admin;

use App\Models\Governorate;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class OrdersListTest extends TestCase
{
    use RefreshDatabase;

    /** @var array<int, Order> in creation order; totals differ (qty 3, 1, 2) */
    private array $orders = [];

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
        $this->actingAs(User::factory()->create()->assignRole('owner'));

        $gov = Governorate::where('name', 'القاهرة')->firstOrFail();
        $variant = ProductVariant::where('is_active', true)->orderBy('id')->firstOrFail();

        foreach ([3, 1, 2] as $i => $qty) {
            $this->post(route('admin.orders.store'), [
                'name' => "عميلة {$i}",
                'phone' => '0111000000'.$i,
                'governorate_id' => $gov->id,
                'address' => 'شارع النصر',
                'payment_method' => 'cod',
                'source' => 'messenger',
                'items' => [['variant_id' => $variant->id, 'qty' => $qty]],
            ])->assertSessionHasNoErrors();
            $this->orders[] = Order::latest('id')->firstOrFail();
        }
    }

    private function column(array $query, string $key): array
    {
        $response = $this->get(route('admin.orders.index', $query + ['status' => 'all']));

        return collect($response->viewData('page')['props']['orders']['data'])->pluck($key)->all();
    }

    public function test_sorts_by_total_ascending_and_descending(): void
    {
        $asc = $this->column(['sort' => 'total', 'dir' => 'asc'], 'total');
        $this->assertCount(3, $asc);
        $expected = $asc;
        sort($expected);
        $this->assertSame($expected, $asc);
        $this->assertSame(array_reverse($expected), $this->column(['sort' => 'total', 'dir' => 'desc'], 'total'));
    }

    public function test_invalid_sort_falls_back_to_newest_first(): void
    {
        $ids = $this->column(['sort' => 'password; drop', 'dir' => 'sideways'], 'id');

        $this->assertSame(array_reverse(array_map(fn ($o) => $o->id, $this->orders)), $ids);
    }

    public function test_sort_prop_is_returned(): void
    {
        $this->get(route('admin.orders.index', ['sort' => 'customer_name', 'dir' => 'asc']))
            ->assertInertia(fn (Assert $p) => $p->where('sort', ['sort' => 'customer_name', 'dir' => 'asc']));

        $this->get(route('admin.orders.index', ['sort' => 'nope']))
            ->assertInertia(fn (Assert $p) => $p->where('sort', ['sort' => 'created_at', 'dir' => 'desc']));
    }
}
