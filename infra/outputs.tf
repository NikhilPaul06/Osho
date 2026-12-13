output "public_ip" {
  description = "VM ka public IP"
  value       = azurerm_public_ip.public_ip.ip_address
}

output "ssh_command" {
  value = "ssh -i ~/.ssh/osho_jenkins adminuser@${azurerm_public_ip.public_ip.ip_address}"
}

output "jenkins_url" {
  value = "http://${azurerm_public_ip.public_ip.ip_address}:8080"
}