<?php

namespace App\Support;

use Illuminate\Contracts\Database\Query\Builder as BuilderContract;
use Illuminate\Http\Request;

/**
 * Whitelisted server-side sorting for admin tables: ?sort=<key>&dir=asc|desc.
 * $columns maps the public key to a column (or a closure that applies the order itself).
 */
class TableSort
{
    /**
     * @param  array<string, string|\Closure>  $columns
     * @return array{sort:string, dir:string}
     */
    public static function apply(BuilderContract $query, Request $request, array $columns, string $default, string $defaultDir = 'desc'): array
    {
        $sort = (string) $request->query('sort', $default);
        $sort = array_key_exists($sort, $columns) ? $sort : $default;
        $dir = $request->query('dir') === 'asc' ? 'asc' : ($request->query('dir') === 'desc' ? 'desc' : $defaultDir);

        $column = $columns[$sort];
        $column instanceof \Closure ? $column($query, $dir) : $query->orderBy($column, $dir);
        if ($sort !== 'id') {
            $query->orderBy('id', 'desc'); // stable pagination
        }

        return ['sort' => $sort, 'dir' => $dir];
    }
}
