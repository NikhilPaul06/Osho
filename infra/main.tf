resource "azurerm_resource_group" "rg" {
  name     = "rg-osho"
  location = var.location

  tags = {
    project = "osho-radio"
    env     = "lab"
  }
}

