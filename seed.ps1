$vehicles = @(
    @{ agencyId = 1; vin = "WBS53AY0NPC123450"; make = "Porsche"; model = "911 GT3 RS"; year = 2024; price = 245000 },
    @{ agencyId = 1; vin = "WBS53AY0NPC123451"; make = "BMW"; model = "M5 Competition"; year = 2023; price = 138500 },
    @{ agencyId = 1; vin = "WBS53AY0NPC123452"; make = "Ferrari"; model = "F8 Tributo"; year = 2022; price = 342000 },
    @{ agencyId = 1; vin = "WBS53AY0NPC123453"; make = "Audi"; model = "RS6 Avant"; year = 2024; price = 125900 }
)

foreach ($v in $vehicles) {
    Invoke-WebRequest -Uri "http://localhost:3000/api/vehicles" -Method POST -Body ($v | ConvertTo-Json) -ContentType "application/json" | Out-Null
    Write-Host "Created: $($v.make) $($v.model)"
}
