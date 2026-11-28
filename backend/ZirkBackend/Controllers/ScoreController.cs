using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SixLabors.ImageSharp;
using System.Security.Claims;
using ZirkBackend.Database;
using ZirkBackend.Helpers;
using ZirkBackend.Services;

namespace ZirkBackend.Controllers;

[ApiController]
[Route("/api/score")]
public class ScoreController(SqliteContext ctx, FileService fileService) : ControllerBase
{
    internal static bool IsImageValid(IFormFile file, out MemoryStream ms)
    {
        ms = new MemoryStream();
        file.CopyTo(ms);
        ms.Position = 0;

        try
        {
            Image.Identify(ms);
            return true;
        }
        catch (InvalidImageContentException)
        {
            return false;
        }
        catch (UnknownImageFormatException)
        {
            return false;
        }
    }

    [Authorize]
    [HttpPost("submit/{gameName}/{key}/{score}")]
    public ActionResult SubmitScore([FromForm] IFormFile? proof, string gameName, string key, int score)
    {
        var identity = HttpContext.User.Identity as ClaimsIdentity;
        if (identity == null) return StatusCode(StatusCodes.Status403Forbidden, "Missing claim");
        var claim = identity.FindFirst(x => x.Type == ClaimTypes.NameIdentifier)?.Value;
        if (claim == null) return StatusCode(StatusCodes.Status403Forbidden, "Missing claim");

        var gamejams = fileService.GetGamejams(Models.NsfwStatus.Nsfw);

        var jam = gamejams.FirstOrDefault(x => x.Name == gameName);
        if (jam == null) return StatusCode(StatusCodes.Status400BadRequest, $"Game {gameName} doesn't exist");

        var leaderboard = jam.Leaderboard?.FirstOrDefault(x => x.Key == key);
        if (leaderboard == null) return StatusCode(StatusCodes.Status400BadRequest, $"Leaderboard key {key} doesn't exist");

        var existing = ctx.Scores.FirstOrDefault(x => x.LeaderboardKey == key && x.GameName == gameName && x.UserId == claim);

        if (existing != null)
        {
            switch (leaderboard.Type)
            {
                case "score":
                    if (score <= existing.Score)
                    {
                        return StatusCode(StatusCodes.Status400BadRequest, $"A better score ({existing.Score}) already exists");
                    }
                    break;
            }
        }

        var path = $"{PathHelper.DataPath}leaderboard/{jam.Name}/{leaderboard.Key}";
        string? extension = null;

        var now = DateTime.UtcNow;

        if (proof != null)
        {
            MemoryStream? ms = null;
            try
            {
                if (!IsImageValid(proof, out ms))
                {
                    return StatusCode(StatusCodes.Status400BadRequest, "The provided file isn't a valid image");
                }
                if (!Directory.Exists(path)) Directory.CreateDirectory(path);

                extension = Path.GetExtension(proof.FileName);
                System.IO.File.WriteAllBytes($"{path}/{claim}-{now:yyyyMMddHHmmss}{extension}", ms.ToArray());
            }
            finally
            {
                ms?.Dispose();
            }
        }

        var oldCreated = existing?.CreatedAt;
        var oldExtension = existing?.FileExtension;
        if (existing == null)
        {
            ctx.Scores.Add(new()
            {
                CreatedAt = now,
                GameName = jam.Name,
                IsManuallyVerified = false,
                LeaderboardKey = leaderboard.Key,
                Score = score,
                UserId = claim,
                FileExtension = extension
            });
        }
        else
        {
            existing.CreatedAt = now;
            existing.Score = score;
            existing.IsManuallyVerified = false;
            existing.FileExtension = extension;
        }
        ctx.SaveChanges();

        if (existing != null && oldExtension != null)
        {
            try
            {
                System.IO.File.Delete($"{path}/{claim}-{oldCreated:yyyyMMddHHmmss}{oldExtension}");
            }
            catch { }
        }

        return StatusCode(StatusCodes.Status204NoContent);
    }
}
