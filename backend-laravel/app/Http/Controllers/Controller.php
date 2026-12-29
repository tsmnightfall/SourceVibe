<?php

namespace App\Http\Controllers;

use Illuminate\Foundation\Validation\ValidatesRequests;
use Illuminate\Routing\Controller as BaseController;
use Illuminate\Http\Request;

abstract class Controller extends BaseController
{
    use ValidatesRequests;

    /**
     * Claims của JWT đã verify (do middleware 'jwt.auth' đặt vào).
     *
     * @return array<string, mixed>
     */
    protected function authClaims(Request $request): array
    {
        return $request->attributes->get('auth', []);
    }
}
