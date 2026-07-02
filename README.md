# AI Video Generator

Monorepo local-first cho hệ thống tạo video AI:

- Frontend: Angular 17
- Backend: ASP.NET Core 8 Web API theo Clean Architecture
- Video Engine: Remotion
- Storage: service abstraction local-first, cấu hình MinIO sẵn trong Docker Compose
- AI: Google Gemini API để sinh storyboard, caption, title, summary, image analysis và Remotion prompt

## Cấu trúc

```text
src/
  Api/
  Application/
  Domain/
  Infrastructure/
frontend/
remotion/
samples/
docker-compose.yml
```

## Chạy local thủ công

Backend:

```powershell
$env:DOTNET_CLI_HOME="$PWD\.dotnet_home"
$env:APPDATA="$PWD\.appdata"
$env:NUGET_PACKAGES="$PWD\.nuget\packages"
$env:GEMINI_API_KEY="your-gemini-api-key"
dotnet restore .\src\Api\Api.csproj --configfile .\NuGet.Config
dotnet run --project .\src\Api\Api.csproj --urls http://localhost:5000
```

Gemini API key:

1. Mở Google AI Studio: https://aistudio.google.com/app/apikey
2. Tạo API key mới.
3. Cấu hình bằng environment variable `GEMINI_API_KEY` hoặc `Gemini:ApiKey` trong `appsettings.json`.
4. Không commit API key vào source control.

Gemini config mặc định:

```json
{
  "Gemini": {
    "ApiKey": "",
    "Model": "gemini-2.5-pro",
    "VisionModel": "gemini-2.5-pro",
    "CaptionModel": "gemini-2.5-flash"
  }
}
```

Frontend:

```powershell
cd frontend
npm install
npm start
```

Remotion:

```powershell
cd remotion
npm install
node render.js --input ./input/storyboard.json --output ./output/video.mp4
```

Docker:

```powershell
copy .env.example .env
# cập nhật GEMINI_API_KEY trong .env
docker compose up --build
```

Ứng dụng:

- Angular: http://localhost:4200
- API health: http://localhost:5000/health
- MinIO console: http://localhost:9001

## API chính

- `POST /api/videos/create`
- `POST /api/videos/{id}/upload-assets`
- `POST /api/videos/{id}/generate-storyboard`
- `POST /api/videos/{id}/render`
- `GET /api/videos/{id}`
- `GET /api/videos/{id}/status`
- `GET /api/videos/{id}/download`

Sample payload nằm trong thư mục `samples/`.

## Flow

1. Tạo video project với thông tin sản phẩm, tone, thời lượng, tỉ lệ.
2. Upload ảnh sản phẩm/logo/ảnh mẫu/audio.
3. Backend gửi product info, asset list và ảnh sản phẩm/logo/reference sang Gemini.
4. Gemini trả storyboard JSON hợp lệ.
5. Chỉnh storyboard trong editor nếu cần.
6. Remotion render MP4 từ storyboard.
7. Lưu output vào storage/MinIO và xem preview/download.

## Ghi chú implementation

Backend hiện dùng in-memory repository để ưu tiên chạy local nhanh. File upload và output MP4 được lưu vào `storage/`, endpoint download trả về URL dạng `/api/files/...`. Docker Compose vẫn chạy MinIO và toàn bộ config MinIO đã có trong `appsettings.json`/`.env.example`; bước tiếp theo tự nhiên là thay `LocalAssetStorageService` bằng MinIO SDK/S3-compatible implementation khi cần production hóa storage.

Luồng hệ thống hiện tại:

```text
Angular -> ASP.NET Core API -> Gemini -> Storyboard JSON -> Remotion -> Storage/MinIO -> Angular preview
```

Remotion render nhận storyboard qua input props JSON và map scene type:

- `intro` -> `IntroScene`
- `product` -> `ProductScene`
- `feature` -> `FeatureScene`
- `price` -> `PriceScene`
- `cta` -> `CtaScene`

Tỉ lệ render:

- `9:16` -> 1080x1920
- `1:1` -> 1080x1080
- `16:9` -> 1920x1080
