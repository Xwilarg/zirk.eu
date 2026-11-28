using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ZirkBackend.Database;

public class ScoreContext
{
    [Key, DatabaseGenerated(DatabaseGeneratedOption.Identity)] public int Id { set; get; }
    public DateTime CreatedAt { set; get; }
    public string UserId { set; get; }

    public string GameName { set; get; }
    public string LeaderboardKey { set; get; }
    public int Score { set; get; }

    public string? FileExtension { set; get; }
    public bool IsManuallyVerified { set; get; }
}
