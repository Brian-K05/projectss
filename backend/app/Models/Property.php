<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Property extends Model
{
    use HasFactory;

    protected $fillable = [
        'landlord_id',
        'title',
        'description',
        'type',
        'price',
        'status',
        'address',
        'city',
        'state',
        'zip_code',
        'country',
        'bedrooms',
        'bathrooms',
        'area',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'area' => 'decimal:2',
        ];
    }

    public function landlord()
    {
        return $this->belongsTo(Landlord::class);
    }

    public function images()
    {
        return $this->hasMany(PropertyImage::class)->orderBy('order');
    }

    public function rentalRequests()
    {
        return $this->hasMany(RentalRequest::class);
    }

    public function bids()
    {
        return $this->hasMany(Bid::class);
    }

    public function isAvailable(): bool
    {
        return $this->status === 'available';
    }

    public function isForRent(): bool
    {
        return $this->type === 'rent';
    }

    public function isForSale(): bool
    {
        return $this->type === 'sale';
    }
}

