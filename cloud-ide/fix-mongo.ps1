Remove-Item "C:\Program Files\MongoDB\Server\8.2\data\mongod.lock" -Force -ErrorAction SilentlyContinue
Start-Service MongoDB
