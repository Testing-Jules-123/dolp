using namespace System.IO;
using namespace System.Management.Automation;
using namespace System.Management.Automation.Host;

[CmdletBinding(SupportsShouldProcess = $True, ConfirmImpact = 'None')]
Param()

# cSpell:words BEEESSS, Paril, Okbd
# cSpell:ignore beeesssimg, beeessshikarifemaleimg, beeessshikarimaleimg, beeesssparilhairstyleextendedimg, beeessswaximg, beeesssokbdimg, beeessshfreworkedanimationsimg

Begin {
  # For debugging if the user wants to.
  # NOTE: These cannot be placed in the 'Param()' block as they are reserved names.
  [bool] $script:Verbose = (($PSBoundParameters.ContainsKey('Verbose') -and $PSBoundParameters.Item('Verbose') -eq $True) -or $VerbosePreference -ne 'SilentlyContinue');
  [bool] $script:Debug   = (($PSBoundParameters.ContainsKey('Debug') -and $PSBoundParameters.Item('Debug') -eq $True) -or $DebugPreference -ne 'SilentlyContinue');
  [bool] $script:Confirm = (($PSBoundParameters.ContainsKey('Confirm') -and $PSBoundParameters.Item('Confirm') -eq $True));
  [bool] $script:WhatIf  = (($PSBoundParameters.ContainsKey('WhatIf') -and $PSBoundParameters.Item('WhatIf') -eq $True) -or $WhatIfPreference -ne $False);

  [string] $DestinationFolder = (Join-Path -Path $PSScriptRoot -ChildPath 'img' `
    -Debug:$script:Debug -Verbose:$script:Verbose);

  If (-not (Test-Path -LiteralPath $DestinationFolder -Debug:$script:Debug -Verbose:$script:Verbose)) {
    Write-Warning -Message "Destination folder at $($DestinationFolder) not found, creating a new one...";
    New-Item -Path $DestinationFolder -ItemType Directory `
      -WhatIf:$script:WhatIf -Confirm:$script:Confirm -Debug:$script:Debug -Verbose:$script:Verbose `
      | Out-Null;
  }

  [string] $SourceFolder = (Join-Path -Path $PSScriptRoot -ChildPath 'imagepacks' `
    -Debug:$script:Debug -Verbose:$script:Verbose);

  If (-not (Test-Path -LiteralPath $SourceFolder -Debug:$script:Debug -Verbose:$script:Verbose)) {
    New-Item -Path $SourceFolder -ItemType Directory `
      -WhatIf:$script:WhatIf -Confirm:$script:Confirm -Debug:$script:Debug -Verbose:$script:Verbose `
      | Out-Null;

    Throw "No source folder found at, $($SourceFolder), created a new one.";
  }

  # Set up the final variable for processing.
  [string] $Chosen = $Null;
} Process {
  # Mapping of the original choices from the Update_Images.bat file.
  # Probably unneeded.
  If ($PSVersionTable.PSVersion.Major -ge 7) {
    [OrderedHashtable] $NameMaps = @{
      'Vanilla'                                           = 'vanillaimg';
      'BEEESSS'                                           = 'beeesssimg';
      'BEEESSS + Hikari Female'                           = 'beeessshikarifemaleimg';
      'BEEESSS + Hikari Male'                             = 'beeessshikarimaleimg';
      'BEEESSS + Paril + Hairstyle Extended'              = 'beeesssparilhairstyleextendedimg';
      'BEEESSS + WAX'                                     = 'beeessswaximg';
      'BEEESSS + Okbd'                                    = 'beeesssokbdimg';
      'BEEESSS + Hikari Female + WIP Reworked Animations' = 'beeessshfreworkedanimationsimg';
    };
  } Else {
    $NameMaps = [ordered] @{
      'Vanilla'                                           = 'vanillaimg';
      'BEEESSS'                                           = 'beeesssimg';
      'BEEESSS + Hikari Female'                           = 'beeessshikarifemaleimg';
      'BEEESSS + Hikari Male'                             = 'beeessshikarimaleimg';
      'BEEESSS + Paril + Hairstyle Extended'              = 'beeesssparilhairstyleextendedimg';
      'BEEESSS + WAX'                                     = 'beeessswaximg';
      'BEEESSS + Okbd'                                    = 'beeesssokbdimg';
      'BEEESSS + Hikari Female + WIP Reworked Animations' = 'beeessshfreworkedanimationsimg';
    };
  }

  [ChoiceDescription[]] $NameMapChoices = @($NameMaps.Keys | Where-Object {
    Return Test-Path -LiteralPath (Join-Path -Path $SourceFolder -ChildPath $NameMaps.Item($_) `
      -Debug:$script:Debug -Verbose:$script:Verbose) -PathType Container `
        -Debug:$script:Debug -Verbose:$script:Verbose;
  } | ForEach-Object { [ChoiceDescription]::new($_) });

  [int] $NameMapChoicesCount = ($NameMapChoices | Measure-Object -Debug:$script:Debug -Verbose:$script:Verbose).Count;

  # Add choices from the imagepacks directory, maybe we can have some sort of JSON or txt file to give them proper names
  # and map those proper names to the directory names.
  [ChoiceDescription[]] $ExtraChoices = @(Get-ChildItem -LiteralPath $SourceFolder -Directory | Where-Object {
    Try {
      Return Test-Path -LiteralPath $_.FullName -PathType Container -Debug:$script:Debug -Verbose:$script:Verbose;
    } Catch {
      Write-Output -InputObject $_ | Out-Host;
      Return $False;
    }
  } | Where-Object {
    # Filter out any that were in the $NameMaps.
    [string] $Key = $_.Name;
    [string[]] $Found = ($NameMaps.Values | Where-Object { $_ -eq $Key });
    Return $Null -eq $Found -or ($Found | Measure-Object -Debug:$script:Debug -Verbose:$script:Verbose).Count -eq 0;
  } | ForEach-Object { [ChoiceDescription]::new($_.Name) });

  [ChoiceDescription[]] $Choices = @(@($NameMapChoices) + @($ExtraChoices));

  [int] $ChoicesCount = ($Choices | Measure-Object -Debug:$script:Debug -Verbose:$script:Verbose).Count;

  # This technically shouldn't happen, but it is a possibility.
  If ($ChoicesCount -eq 0) {
    Throw 'No choices of image packs avaliable.';
  }

  # NOTE: Disabled because no easy way to choose via number with
  #       System.Management.Automation.Host.PSHostUserInterface.PromptForChoice()
  # [int] $Prompt = $Host.UI.PromptForChoice('Choose an image pack:', 'Enter the number of your choice:', $Choices, 0);

  Write-Information -MessageData 'Choose an image pack:' -InformationAction Continue `
    -Debug:$script:Debug -Verbose:$script:Verbose;

  For ([int] $Index = 0; $Index -lt $ChoicesCount; $Index++) {
    [ChoiceDescription] $Choice = $Choices[$Index];

    If ($Null -ne $Choice -and -not ([string]::IsNullOrWhiteSpace($Choice.Label))) {
      Write-Information -MessageData "[$($Index)] $($Choice.Label)" -InformationAction Continue `
        -Verbose:$script:Verbose -Debug:$script:Debug;
    }
  }

  [int] $Prompt = -1;
  [object] $PromptChoice = (Read-Host -Prompt 'Enter the number of your choice' -Verbose:$script:Verbose -Debug:$script:Debug);

  # NOTE: Disregard the next comment as it is unapplicable
  # This also shouldn't happen, as System.Management.Automation.Host.PSHostUserInterface.PromptForChoice() gives very
  # specific choices, but just incase.
  If (-not ([int]::TryParse($PromptChoice, [Ref] $Prompt)) -or $Prompt -lt 0 -or $Prompt -ge $ChoicesCount) {
    Write-Verbose -Message "Got $($Prompt) less than 0 or greater than the maximum choices of $($ChoicesCount - 1)";
    Throw 'Invalid choice. Please enter a number from the list.';
  }

  # We should check the $NameMapChoices list length, and make sure it's within it's range so that we can then use the
  # $NameMaps values for the chosen image pack.
  If ($NameMapChoicesCount -ne 0 -and $Prompt -lt $NameMapChoicesCount) {
    $Chosen = $NameMaps.Item($Choices[$Prompt].Label);
  } Else {
    $Chosen = $Choices[$Prompt].Label;
  }

  # Edge case just incase there is no applied value to $Chosen.
  # NOTE: We must use System.String.IsNullOrWhiteSpace() or System.String.IsNullOrEmpty() because a $Null value passed
  #       to a System.String type in PowerShell, is an empty string, and this is technically not $Null.
  #       I am checking if it's not whitespace as well as Empty (System.String.IsNullOrWhiteSpace() does both) because
  #       no directory should have a only whitespace name as well.
  If ([string]::IsNullOrWhiteSpace($Chosen)) {
    Throw 'No chosen item.';
  }

  # We add the chosen value to the source folder path.
  $Chosen = (Join-Path -Path $SourceFolder -ChildPath $Chosen -Debug:$script:Debug -Verbose:$script:Verbose);

  # Just incase the chosen directory does not exist anymore, we will throw and error, obviously this shouldn't happen.
  If (-not (Test-Path -LiteralPath $Chosen -PathType Container -Debug:$script:Debug -Verbose:$script:Verbose)) {
    Throw "Edge case: no path found at $($Chosen)";
  }

  # Finally we copy the items.
  # NOTE: Since I need to use a wildcard '*' I will escape the chosen path, because if the chosen path has characters
  #       that are used in wildcard patterns it will have issues copying.
  Copy-Item -Path (Join-Path -Path ([WildcardPattern]::Escape($Chosen)) -ChildPath '*' -Debug:$script:Debug -Verbose:$script:Verbose) `
    -Destination $DestinationFolder -Recurse -Force `
    -WhatIf:$script:WhatIf -Confirm:$script:Confirm -Debug:$script:Debug -Verbose:$script:Verbose;

  Write-Information -MessageData "Contents of `"$($Chosen)`" have been successfully copied to `"$($DestinationFolder)`"." -InformationAction Continue `
    -Debug:$script:Debug -Verbose:$script:Verbose;
}
