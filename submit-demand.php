<?php

function redirect_back(string $status): void
{
    header("Location: ./index.html?form=" . urlencode($status) . "#inquiry");
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    redirect_back("error");
}

function clean_text(string $value): string
{
    return trim(str_replace(["\r", "\n"], " ", $value));
}

$name = clean_text($_POST["name"] ?? "");
$email = filter_var(trim($_POST["email"] ?? ""), FILTER_VALIDATE_EMAIL);
$phone = clean_text($_POST["phone"] ?? "");
$location = clean_text($_POST["location"] ?? "");
$projectType = clean_text($_POST["project_type"] ?? "");
$timeline = clean_text($_POST["timeline"] ?? "");
$description = trim($_POST["description"] ?? "");
$permitStatus = clean_text($_POST["permit_status"] ?? "");
$budget = clean_text($_POST["budget"] ?? "");

if ($name === "" || $email === false || $projectType === "" || $description === "") {
    redirect_back("error");
}

$recipient = "mipastav@centrum.cz";
$subject = "Nová nezávazná poptávka z webu mipastav.cz";

$bodyLines = [
    "Jméno / firma: " . $name,
    "E-mail: " . $email,
    "Telefon: " . ($phone !== "" ? $phone : "neuvedeno"),
    "Lokalita realizace: " . ($location !== "" ? $location : "neuvedeno"),
    "Typ projektu: " . $projectType,
    "Předpokládaný termín realizace: " . ($timeline !== "" ? $timeline : "neuvedeno"),
    "Máte již stavební povolení?: " . ($permitStatus !== "" ? $permitStatus : "neuvedeno"),
    "Předpokládaný rozpočet: " . ($budget !== "" ? $budget : "neuvedeno"),
    "",
    "Stručný popis záměru:",
    $description,
];

$body = implode("\n", $bodyLines);
$headers = [
    "From: mipastav@centrum.cz",
    "Reply-To: " . $email,
    "MIME-Version: 1.0",
];

$attachment = $_FILES["attachment"] ?? null;

if ($attachment && ($attachment["error"] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_OK) {
    $filePath = $attachment["tmp_name"];
    $fileName = basename($attachment["name"]);
    $fileData = chunk_split(base64_encode((string) file_get_contents($filePath)));
    $boundary = "mipastav-" . md5((string) microtime(true));

    $headers[] = "Content-Type: multipart/mixed; boundary=\"" . $boundary . "\"";

    $message = "--" . $boundary . "\n";
    $message .= "Content-Type: text/plain; charset=UTF-8\n";
    $message .= "Content-Transfer-Encoding: 8bit\n\n";
    $message .= $body . "\n\n";
    $message .= "--" . $boundary . "\n";
    $message .= "Content-Type: application/octet-stream; name=\"" . $fileName . "\"\n";
    $message .= "Content-Disposition: attachment; filename=\"" . $fileName . "\"\n";
    $message .= "Content-Transfer-Encoding: base64\n\n";
    $message .= $fileData . "\n";
    $message .= "--" . $boundary . "--";
} else {
    $headers[] = "Content-Type: text/plain; charset=UTF-8";
    $message = $body;
}

$sent = mail($recipient, "=?UTF-8?B?" . base64_encode($subject) . "?=", $message, implode("\r\n", $headers));

redirect_back($sent ? "success" : "error");
